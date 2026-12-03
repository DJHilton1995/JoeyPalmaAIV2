import {
  auth,
  db,
  FIREBASE_SCHEMA_VERSION,
  OperationType,
  handleFirestoreError,
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  query,
  where
} from '../firebase';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  imageUrl?: string;
  citations?: any[];
  groundingChunks?: any[];
  envelopeMeta?: any;
  securityAttestation?: any;
}

export interface Conversation {
  id: string;
  userId?: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  schemaVersion?: number;
}

// In-memory cache for guest / unauthenticated sessions
let memoryConversations: Conversation[] = [];

export function generateConversationTitle(firstMessage: string): string {
  const clean = firstMessage
    .replace(/<[^>]*>/g, '')
    .replace(/[#*`_]/g, '')
    .trim();
  if (!clean) return 'New Conversation';
  const firstLine = clean.split('\n')[0].trim();
  if (firstLine.length <= 36) return firstLine;
  return firstLine.substring(0, 36).trim() + '...';
}

export async function fetchUserConversations(): Promise<Conversation[]> {
  const user = auth.currentUser;
  if (!user) {
    return [...memoryConversations].sort((a, b) => b.updatedAt - a.updatedAt);
  }

  const path = `users/${user.uid}/conversations`;
  try {
    const collRef = collection(db, path);
    const q = query(collRef, where('userId', '==', user.uid));
    const snapshot = await getDocs(q);
    const convos: Conversation[] = [];
    snapshot.forEach((docSnap) => {
      convos.push(docSnap.data() as Conversation);
    });
    if (convos.length > 0) {
      return convos.sort((a, b) => b.updatedAt - a.updatedAt);
    }
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.LIST, path);
    } catch {
      // Fall back to in-memory conversations if user isn't authorized for cloud persistence
    }
  }

  return [...memoryConversations].sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveConversation(convo: Conversation): Promise<void> {
  const user = auth.currentUser;

  const idx = memoryConversations.findIndex((c) => c.id === convo.id);
  if (idx >= 0) {
    memoryConversations[idx] = convo;
  } else {
    memoryConversations.unshift(convo);
  }

  if (user) {
    const path = `users/${user.uid}/conversations`;
    try {
      const docRef = doc(db, path, convo.id);
      await setDoc(
        docRef,
        {
          id: convo.id,
          userId: user.uid,
          title: convo.title.slice(0, 160),
          messages: convo.messages.slice(-100),
          createdAt: convo.createdAt,
          updatedAt: convo.updatedAt,
          schemaVersion: FIREBASE_SCHEMA_VERSION
        },
        { merge: true }
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `${path}/${convo.id}`);
      } catch {
        // Keep RAM copy
      }
    }
  }
}

export async function renameConversation(convoId: string, newTitle: string): Promise<void> {
  const user = auth.currentUser;

  const match = memoryConversations.find((c) => c.id === convoId);
  if (match) {
    match.title = newTitle;
    match.updatedAt = Date.now();
  }

  if (user) {
    const path = `users/${user.uid}/conversations`;
    try {
      const docRef = doc(db, path, convoId);
      await setDoc(
        docRef,
        {
          id: convoId,
          userId: user.uid,
          title: newTitle.slice(0, 160),
          updatedAt: Date.now(),
          schemaVersion: FIREBASE_SCHEMA_VERSION
        },
        { merge: true }
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `${path}/${convoId}`);
      } catch {
        // Keep RAM copy
      }
    }
  }
}

export async function deleteConversation(convoId: string): Promise<void> {
  const user = auth.currentUser;

  memoryConversations = memoryConversations.filter((c) => c.id !== convoId);

  if (user) {
    const path = `users/${user.uid}/conversations`;
    try {
      const docRef = doc(db, path, convoId);
      await deleteDoc(docRef);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `${path}/${convoId}`);
      } catch {
        // Keep RAM state
      }
    }
  }
}
