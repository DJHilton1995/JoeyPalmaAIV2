import { auth, db, collection, getDocs, doc, setDoc, deleteDoc, query, orderBy } from '../firebase';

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
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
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

  try {
    const collRef = collection(db, `users/${user.uid}/conversations`);
    const q = query(collRef, orderBy('updatedAt', 'desc'));
    const snapshot = await getDocs(q);
    const convos: Conversation[] = [];
    snapshot.forEach((docSnap) => {
      convos.push(docSnap.data() as Conversation);
    });
    if (convos.length > 0) {
      return convos;
    }
  } catch (err) {
    console.warn('Firestore fetch conversations warning:', err);
  }

  return [...memoryConversations].sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveConversation(convo: Conversation): Promise<void> {
  const user = auth.currentUser;

  // Update in-memory list
  const idx = memoryConversations.findIndex((c) => c.id === convo.id);
  if (idx >= 0) {
    memoryConversations[idx] = convo;
  } else {
    memoryConversations.unshift(convo);
  }

  if (user) {
    try {
      const docRef = doc(db, `users/${user.uid}/conversations`, convo.id);
      await setDoc(docRef, convo, { merge: true });
    } catch (err) {
      console.warn('Firestore save conversation warning:', err);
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
    try {
      const docRef = doc(db, `users/${user.uid}/conversations`, convoId);
      await setDoc(docRef, { title: newTitle, updatedAt: Date.now() }, { merge: true });
    } catch (err) {
      console.warn('Firestore rename conversation warning:', err);
    }
  }
}

export async function deleteConversation(convoId: string): Promise<void> {
  const user = auth.currentUser;

  memoryConversations = memoryConversations.filter((c) => c.id !== convoId);

  if (user) {
    try {
      const docRef = doc(db, `users/${user.uid}/conversations`, convoId);
      await deleteDoc(docRef);
    } catch (err) {
      console.warn('Firestore delete conversation warning:', err);
    }
  }
}
