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
  updateDoc,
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
  topic: string;
  summary?: string;
  isCustomTitle?: boolean;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  schemaVersion?: number;
}

export interface PreviousChatMemoryItem {
  id: string;
  topic: string;
  title: string;
  updatedAt: string;
  summary: string;
}

export const TOPIC_ORDER = [
  'Creative & Art',
  'Fitness & Health',
  'Tech & Coding',
  'Science & Research',
  'Work & Projects',
  'Lifestyle & Advice',
  'General Chat'
] as const;

// In-memory cache for guest / unauthenticated sessions
let memoryConversations: Conversation[] = [];

export function inferConversationTopic(input: string | ChatMessage[]): string {
  const text =
    typeof input === 'string'
      ? input
      : input
          .filter((m) => m.id !== 'welcome_joey_palma' && !m.id.startsWith('welcome_'))
          .map((m) => m.content)
          .join(' ');

  const lower = text.toLowerCase();
  if (!lower.trim()) return 'General Chat';

  if (
    /\b(draw|paint|sketch|art|artwork|illustration|physique|portrait|comic|graphic\s+novel|image|picture|photo|design|pose|aesthetic|render|gallery|studio|music|song|movie|cinema|writing|story|poem)\b/.test(
      lower
    )
  ) {
    return 'Creative & Art';
  }
  if (
    /\b(workout|gym|muscle|bicep|bench|dumbbell|cardio|protein|calorie|nutrition|diet|fitness|training|stretch|sleep|run|running|marathon|weights|exercise|squat|deadlift|health)\b/.test(
      lower
    )
  ) {
    return 'Fitness & Health';
  }
  if (
    /\b(code|coding|program|programming|typescript|javascript|python|react|vite|node|express|api|server|database|sql|firebase|firestore|bug|error|deploy|docker|git|cyber|security|encrypt|wireguard|vault|password|linux|terminal)\b/.test(
      lower
    )
  ) {
    return 'Tech & Coding';
  }
  if (
    /\b(research|study|studies|paper|pubmed|openalex|doi|science|scientific|biology|chemistry|physics|astronomy|neuroscience|medical|clinical|psychology|experiment|theory|hypothesis)\b/.test(
      lower
    )
  ) {
    return 'Science & Research';
  }
  if (
    /\b(project|business|startup|career|job|resume|interview|finance|budget|invest|marketing|client|meeting|strategy|schedule|productivity|goal|plan)\b/.test(
      lower
    )
  ) {
    return 'Work & Projects';
  }
  if (
    /\b(day|weekend|dinner|food|cook|recipe|travel|trip|vacation|friend|relationship|date|dating|feeling|mood|advice|coffee|dog|cat|home|hobby)\b/.test(
      lower
    )
  ) {
    return 'Lifestyle & Advice';
  }

  return 'General Chat';
}

export function generateConversationTitle(firstMessage: string): string {
  let clean = firstMessage
    .replace(/<[^>]*>/g, '')
    .replace(/[#*`_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!clean) return 'New Conversation';

  // Strip casual greeting lead-ins so the title captures the actual substance
  clean = clean
    .replace(
      /^(hey|hi|hello|yo|sup|joey|hey joey|hi joey|hello joey)[,!.\s-]*/i,
      ''
    )
    .replace(
      /^(can you|could you|please|help me|i want to|i need to|tell me about|let'?s talk about)\s+/i,
      ''
    )
    .trim();

  if (!clean) {
    clean = firstMessage.replace(/<[^>]*>/g, '').replace(/[#*`_]/g, '').trim();
  }

  const firstLine = clean.split('\n')[0].trim();
  const formatted = firstLine.charAt(0).toUpperCase() + firstLine.slice(1);
  if (formatted.length <= 42) return formatted;
  return formatted.substring(0, 42).trim() + '...';
}

export function generateConversationSummary(convo: Conversation): string {
  const substantive = convo.messages.filter(
    (m) => m.id !== 'welcome_joey_palma' && !m.id.startsWith('welcome_') && m.content.trim().length > 0
  );
  if (substantive.length === 0) return '';

  const userPoints = substantive
    .filter((m) => m.role === 'user')
    .slice(-3)
    .map((m) => m.content.replace(/\s+/g, ' ').trim().slice(0, 110));

  const lastAssistant = [...substantive]
    .reverse()
    .find((m) => m.role === 'assistant');

  const parts: string[] = [];
  if (userPoints.length > 0) {
    parts.push(`User discussed: ${userPoints.join(' | ')}`);
  }
  if (lastAssistant) {
    const cleanReply = lastAssistant.content
      .replace(/<[^>]*>/g, '')
      .replace(/[#*`_]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);
    if (cleanReply) {
      parts.push(`Joey noted: ${cleanReply}`);
    }
  }

  return parts.join(' — ').slice(0, 560);
}

export function buildPreviousChatsMemoryDigest(
  conversations: Conversation[],
  activeConversationId: string
): PreviousChatMemoryItem[] {
  return conversations
    .filter((c) => {
      if (c.id === activeConversationId) return false;
      return c.messages.some(
        (m) => m.role === 'user' && m.content.trim().length > 0
      );
    })
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 15)
    .map((c) => ({
      id: c.id,
      topic: c.topic || inferConversationTopic(c.messages),
      title: c.title || 'Untitled Chat',
      updatedAt: new Date(c.updatedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric'
      }),
      summary: (c.summary || generateConversationSummary(c)).slice(0, 320)
    }));
}

function normalizeConversation(raw: Partial<Conversation>): Conversation {
  const messages = Array.isArray(raw.messages) ? raw.messages : [];
  const topic = raw.topic && raw.topic.trim() ? raw.topic.trim() : inferConversationTopic(messages);
  return {
    id: raw.id || `convo_${Date.now()}`,
    userId: raw.userId,
    title: raw.title || 'New Conversation',
    topic,
    summary: raw.summary,
    isCustomTitle: Boolean(raw.isCustomTitle),
    messages,
    createdAt: raw.createdAt || Date.now(),
    updatedAt: raw.updatedAt || Date.now(),
    schemaVersion: raw.schemaVersion
  };
}

export async function fetchUserConversations(): Promise<Conversation[]> {
  const user = auth.currentUser;
  if (!user) {
    return [...memoryConversations]
      .map(normalizeConversation)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }

  const path = `users/${user.uid}/conversations`;
  try {
    const collRef = collection(db, path);
    const q = query(collRef, where('userId', '==', user.uid));
    const snapshot = await getDocs(q);
    const convos: Conversation[] = [];
    snapshot.forEach((docSnap) => {
      convos.push(normalizeConversation(docSnap.data() as Conversation));
    });
    if (convos.length > 0) {
      memoryConversations = convos;
      return convos.sort((a, b) => b.updatedAt - a.updatedAt);
    }
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.LIST, path);
    } catch {
      // Fall back to in-memory conversations if user isn't authorized for cloud persistence
    }
  }

  return [...memoryConversations]
    .map(normalizeConversation)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveConversation(convo: Conversation): Promise<void> {
  const user = auth.currentUser;
  const normalized = normalizeConversation({
    ...convo,
    summary: convo.summary || generateConversationSummary(convo)
  });

  const idx = memoryConversations.findIndex((c) => c.id === normalized.id);
  if (idx >= 0) {
    memoryConversations[idx] = normalized;
  } else {
    memoryConversations.unshift(normalized);
  }

  if (user) {
    const path = `users/${user.uid}/conversations`;
    try {
      const docRef = doc(db, path, normalized.id);
      const sanitizedMessages = JSON.parse(
        JSON.stringify(normalized.messages.slice(-100))
      );
      await setDoc(
        docRef,
        {
          id: normalized.id,
          userId: user.uid,
          title: normalized.title.slice(0, 160),
          topic: normalized.topic.slice(0, 64),
          summary: (normalized.summary || '').slice(0, 600),
          isCustomTitle: Boolean(normalized.isCustomTitle),
          messages: sanitizedMessages,
          createdAt: normalized.createdAt,
          updatedAt: normalized.updatedAt,
          schemaVersion: FIREBASE_SCHEMA_VERSION
        },
        { merge: true }
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `${path}/${normalized.id}`);
      } catch {
        // Keep RAM copy
      }
    }
  }
}

export async function renameConversation(
  convoId: string,
  newTitle: string,
  newTopic?: string
): Promise<void> {
  const user = auth.currentUser;
  const now = Date.now();
  const cleanTitle = newTitle.trim().slice(0, 160) || 'Untitled Conversation';

  const match = memoryConversations.find((c) => c.id === convoId);
  if (match) {
    match.title = cleanTitle;
    if (newTopic) match.topic = newTopic.trim().slice(0, 64);
    match.isCustomTitle = true;
    match.updatedAt = now;
  }

  if (user) {
    const path = `users/${user.uid}/conversations`;
    try {
      const docRef = doc(db, path, convoId);
      const patchPayload: Record<string, any> = {
        title: cleanTitle,
        isCustomTitle: true,
        updatedAt: now,
        schemaVersion: FIREBASE_SCHEMA_VERSION
      };
      if (newTopic) {
        patchPayload.topic = newTopic.trim().slice(0, 64);
      }
      try {
        await updateDoc(docRef, patchPayload);
      } catch (updateErr: any) {
        if (updateErr?.code === 'not-found') {
          await setDoc(docRef, {
            id: convoId,
            userId: user.uid,
            title: cleanTitle,
            topic: newTopic ? newTopic.trim().slice(0, 64) : (match?.topic || 'General Chat'),
            summary: (match?.summary || '').slice(0, 600),
            isCustomTitle: true,
            messages: JSON.parse(JSON.stringify((match?.messages || []).slice(-100))),
            createdAt: match?.createdAt || now,
            updatedAt: now,
            schemaVersion: FIREBASE_SCHEMA_VERSION
          });
        } else {
          throw updateErr;
        }
      }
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
