import { auth, db, FIREBASE_SCHEMA_VERSION, handleFirestoreError, OperationType, doc, getDoc, setDoc } from '../firebase';
import {
  hmacSha256,
  sha256,
  u8ToHex,
  isolateUntrustedDatabaseContext
} from './wireguardCrypto';

export interface CognitiveMemory {
  text: string;
  tags: string[];
  createdAt: number;
  wgSignature?: string; // WireGuard HMAC-SHA256 integrity signature for DB pipeline authentication
}

const DB_PIPELINE_DOMAIN_KEY = new TextEncoder().encode('JoeyPalma-WireGuard-DB-Pipeline-v2');

export function computeMemorySignature(text: string, createdAt: number): string {
  const payload = new TextEncoder().encode(`${text}|${createdAt}`);
  return u8ToHex(hmacSha256(sha256(DB_PIPELINE_DOMAIN_KEY), payload));
}

export function verifyMemorySignature(mem: CognitiveMemory): boolean {
  if (!mem.wgSignature || !mem.createdAt) return false;
  const expected = computeMemorySignature(mem.text, mem.createdAt);
  return expected === mem.wgSignature;
}

export function parseStringMemory(m: string): CognitiveMemory {
  const tags: string[] = [];
  const categoryMatch = m.match(/^\[Category:\s*([^\]]+)\]/i) || m.match(/^\[([^\]:]+):\s*([^\]]+)\]/i);
  if (categoryMatch) {
    tags.push(categoryMatch[1].trim());
  } else {
    const lower = m.toLowerCase();
    if (lower.includes('project') || lower.includes('work') || lower.includes('code') || lower.includes('repo')) {
      tags.push('Project');
    }
    if (lower.includes('secure') || lower.includes('wireguard') || lower.includes('key') || lower.includes('token') || lower.includes('encryption')) {
      tags.push('Security');
    }
    if (tags.length === 0) {
      tags.push('Research');
    }
  }

  const createdAt = Date.now();
  const safeText = isolateUntrustedDatabaseContext(m);
  return {
    text: safeText,
    tags: Array.from(new Set(tags)),
    createdAt,
    wgSignature: computeMemorySignature(safeText, createdAt)
  };
}

export async function fetchCognitiveMemories(): Promise<CognitiveMemory[]> {
  if (!auth.currentUser) return [];
  const path = `users/${auth.currentUser.uid}/settings/cognitive_memory`;
  try {
    const docRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'cognitive_memory');
    const snap = await getDoc(docRef);
    if (snap.exists() && Array.isArray(snap.data().memories)) {
      const raw = snap.data().memories as any[];
      return raw.map((m) => {
        if (typeof m === 'string') {
          return parseStringMemory(m);
        }
        const createdAt = m.createdAt || Date.now();
        const cleanText = isolateUntrustedDatabaseContext(String(m.text || ''));
        return {
          text: cleanText,
          tags: Array.isArray(m.tags) ? m.tags : ['General'],
          createdAt,
          wgSignature: m.wgSignature || computeMemorySignature(cleanText, createdAt)
        };
      });
    }
    return [];
  } catch (e) {
    handleFirestoreError(e, OperationType.GET, path);
    return [];
  }
}

export async function saveCognitiveMemory(memory: CognitiveMemory | string): Promise<void> {
  if (!auth.currentUser) return;
  const path = `users/${auth.currentUser.uid}/settings/cognitive_memory`;
  try {
    const docRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'cognitive_memory');
    const snap = await getDoc(docRef);
    const createdAt = typeof memory === 'string' ? Date.now() : (memory.createdAt || Date.now());
    const rawText = typeof memory === 'string' ? memory : memory.text;
    const cleanText = isolateUntrustedDatabaseContext(rawText);

    const obj: CognitiveMemory = typeof memory === 'string'
      ? parseStringMemory(cleanText)
      : {
          text: cleanText,
          tags: memory.tags,
          createdAt,
          wgSignature: computeMemorySignature(cleanText, createdAt)
        };

    if (!snap.exists()) {
      await setDoc(docRef, {
        userId: auth.currentUser.uid,
        memories: [obj],
        schemaVersion: FIREBASE_SCHEMA_VERSION
      });
    } else {
      const current = Array.isArray(snap.data().memories) ? snap.data().memories : [];
      const deduplicated = current.filter((item: any) => {
        const existingText = typeof item === 'string' ? item : item.text;
        return existingText !== obj.text;
      });
      await setDoc(
        docRef,
        {
          userId: auth.currentUser.uid,
          memories: [...deduplicated, obj].slice(-40),
          schemaVersion: FIREBASE_SCHEMA_VERSION
        },
        { merge: true }
      );
    }
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, path);
  }
}

export async function deleteCognitiveMemory(memory: CognitiveMemory | string): Promise<void> {
  if (!auth.currentUser) return;
  const path = `users/${auth.currentUser.uid}/settings/cognitive_memory`;
  try {
    const docRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'cognitive_memory');
    const snap = await getDoc(docRef);
    if (snap.exists() && Array.isArray(snap.data().memories)) {
      const current = snap.data().memories as any[];
      const textToMatch = typeof memory === 'string' ? memory : memory.text;
      const filtered = current.filter((m) => {
        const mText = typeof m === 'string' ? m : m.text;
        return mText !== textToMatch;
      });
      await setDoc(
        docRef,
        {
          userId: auth.currentUser.uid,
          memories: filtered,
          schemaVersion: FIREBASE_SCHEMA_VERSION
        },
        { merge: true }
      );
    }
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, path);
  }
}
