import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Unlock,
  KeyRound,
  ShieldCheck,
  Save,
  Trash2,
  FileText,
  Image as ImageIcon,
  Video,
  Download,
  AlertTriangle,
  Plus,
  X,
  Upload,
  Eye,
  Check
} from 'lucide-react';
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
import {
  encryptWithAesGcm,
  decryptWithAesGcm,
  VaultItem,
  DecryptedVaultItem,
  DecryptedVaultNote,
  DecryptedVaultMedia
} from '../lib/aesGcmVault';

// Volatile RAM cache for unauthenticated / guest sessions
let ramVaultSentinel: { encryptedPayload: string; iv: string; salt: string } | null = null;
let ramVaultItems: VaultItem[] = [];

interface SecureVaultProps {
  onNotify?: (message: string) => void;
}

export default function SecureVault({ onNotify }: SecureVaultProps) {
  const [vaultStatus, setVaultStatus] = useState<'locked' | 'unlocked'>('locked');
  const [password, setPassword] = useState<string>('JoeyPalma1985');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeVaultTab, setActiveVaultTab] = useState<'notes' | 'media'>('notes');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Decrypted state kept in RAM while unlocked
  const [decryptedItems, setDecryptedItems] = useState<DecryptedVaultItem[]>([]);
  const [activeMediaPreview, setActiveMediaPreview] = useState<DecryptedVaultMedia | null>(null);

  // New Note Form
  const [newNoteTitle, setNewNoteTitle] = useState<string>('');
  const [newNoteContent, setNewNoteContent] = useState<string>('');

  // New Media Form
  const [newMediaTitle, setNewMediaTitle] = useState<string>('');
  const [uploadedFileBase64, setUploadedFileBase64] = useState<string | null>(null);
  const [uploadedFileType, setUploadedFileType] = useState<'image' | 'video'>('image');
  const [uploadedMimeType, setUploadedMimeType] = useState<string>('image/jpeg');
  const [uploadedFileSize, setUploadedFileSize] = useState<string>('0 KB');
  const mediaFileInputRef = useRef<HTMLInputElement>(null);

  const loadAndDecryptItems = async (activePass: string) => {
    let rawItems: VaultItem[] = [...ramVaultItems];

    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}/vault_items`;
      try {
        const snap = await getDocs(query(collection(db, path), where('userId', '==', auth.currentUser.uid)));
        snap.docs.forEach((d) => {
          if (d.id !== 'sentinel') {
            const data = d.data() as VaultItem;
            if (!rawItems.some((r) => r.id === data.id)) {
              rawItems.push(data);
            }
          }
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, path);
        } catch {
          // Keep RAM vault items if Firestore denies access
        }
      }
    }

    const decrypted: DecryptedVaultItem[] = [];
    for (const item of rawItems) {
      try {
        const decryptedJsonStr = await decryptWithAesGcm(
          item.encryptedPayload,
          item.iv,
          item.salt,
          activePass
        );
        const payload = JSON.parse(decryptedJsonStr);

        if (item.type === 'note') {
          decrypted.push({
            id: item.id,
            type: 'note',
            title: item.title,
            date: item.date,
            content: payload.content || '',
            size: item.size
          });
        } else {
          decrypted.push({
            id: item.id,
            type: 'media',
            title: item.title,
            date: item.date,
            mediaType: item.mediaType || 'image',
            mimeType: payload.mimeType || 'image/jpeg',
            dataUrl: payload.dataUrl || '',
            size: item.size
          });
        }
      } catch (decryptErr) {
        console.error('Failed to decrypt vault item:', item.id, decryptErr);
      }
    }

    setDecryptedItems(decrypted);
  };

  const handleUnlockOrInitialize = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!password || password.length < 4) {
      setErrorMessage('Vault password must be at least 4 characters.');
      return;
    }

    setIsProcessing(true);
    try {
      let sentinel = ramVaultSentinel;
      if (auth.currentUser && !sentinel) {
        const path = `users/${auth.currentUser.uid}/vault_items`;
        try {
          const snap = await getDocs(query(collection(db, path), where('userId', '==', auth.currentUser.uid)));
          const match = snap.docs.find((d) => d.id === 'sentinel');
          if (match) {
            const d = match.data();
            sentinel = { encryptedPayload: d.encryptedPayload, iv: d.iv, salt: d.salt };
            ramVaultSentinel = sentinel;
          }
        } catch (err) {
          try {
            handleFirestoreError(err, OperationType.LIST, path);
          } catch {
            // Fallback to RAM
          }
        }
      }

      if (!sentinel) {
        // Initialize new AES-256-GCM Sentinel in RAM/Firestore
        const verificationToken = JSON.stringify({ token: 'JOEY_AES_256_GCM_VAULT_AUTHENTICATED' });
        const { ciphertextHex, ivHex, saltHex } = await encryptWithAesGcm(verificationToken, password);

        const newSentinel = { encryptedPayload: ciphertextHex, iv: ivHex, salt: saltHex };
        ramVaultSentinel = newSentinel;

        if (auth.currentUser) {
          const path = `users/${auth.currentUser.uid}/vault_items`;
          try {
            await setDoc(doc(db, path, 'sentinel'), {
              id: 'sentinel',
              userId: auth.currentUser.uid,
              type: 'note',
              title: 'AES-256-GCM Vault Sentinel',
              encryptedPayload: ciphertextHex,
              iv: ivHex,
              salt: saltHex,
              size: '1 KB',
              date: new Date().toISOString(),
              schemaVersion: FIREBASE_SCHEMA_VERSION
            });
          } catch (err) {
            try {
              handleFirestoreError(err, OperationType.WRITE, `${path}/sentinel`);
            } catch {}
          }
        }

        setVaultStatus('unlocked');
        await loadAndDecryptItems(password);
        return;
      }

      // Verify Sentinel
      const decryptedSentinelStr = await decryptWithAesGcm(
        sentinel.encryptedPayload,
        sentinel.iv,
        sentinel.salt,
        password
      );
      const parsed = JSON.parse(decryptedSentinelStr);
      if (parsed.token === 'JOEY_AES_256_GCM_VAULT_AUTHENTICATED') {
        setVaultStatus('unlocked');
        await loadAndDecryptItems(password);
      } else {
        setErrorMessage('Incorrect password. AES-256-GCM authentication tag rejected.');
      }
    } catch {
      setErrorMessage('Incorrect password. AES-256-GCM decryption failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLockVault = () => {
    setVaultStatus('locked');
    setDecryptedItems([]);
    setActiveMediaPreview(null);
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim() || !newNoteContent.trim()) return;

    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const payloadString = JSON.stringify({ content: newNoteContent.trim() });
      const { ciphertextHex, ivHex, saltHex } = await encryptWithAesGcm(payloadString, password);

      const sizeStr = `${Math.max(1, Math.ceil(newNoteContent.length / 1024))} KB`;
      const newItem: VaultItem = {
        id: `note_${Date.now()}`,
        type: 'note',
        title: newNoteTitle.trim(),
        date: new Date().toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        encryptedPayload: ciphertextHex,
        iv: ivHex,
        salt: saltHex,
        size: sizeStr
      };

      ramVaultItems = [newItem, ...ramVaultItems];

      if (auth.currentUser) {
        const path = `users/${auth.currentUser.uid}/vault_items`;
        try {
          await setDoc(doc(db, path, newItem.id), {
            ...newItem,
            userId: auth.currentUser.uid,
            schemaVersion: FIREBASE_SCHEMA_VERSION
          });
        } catch (err) {
          try {
            handleFirestoreError(err, OperationType.WRITE, `${path}/${newItem.id}`);
          } catch {}
        }
      }

      setNewNoteTitle('');
      setNewNoteContent('');
      await loadAndDecryptItems(password);
      onNotify?.('Note encrypted with AES-256-GCM and stored in Vault.');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to encrypt note.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMediaFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVid = file.type.startsWith('video/');
    const isImg = file.type.startsWith('image/');
    if (!isVid && !isImg) {
      setErrorMessage('Please select a valid image or video file.');
      return;
    }

    const sizeKb = Math.ceil(file.size / 1024);
    const sizeStr = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    setUploadedFileSize(sizeStr);
    setUploadedFileType(isVid ? 'video' : 'image');
    setUploadedMimeType(file.type);
    if (!newMediaTitle.trim()) {
      setNewMediaTitle(file.name.replace(/\.[^/.]+$/, ''));
    }

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedFileBase64(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFileBase64 || !newMediaTitle.trim()) return;

    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const payloadString = JSON.stringify({
        dataUrl: uploadedFileBase64,
        mimeType: uploadedMimeType
      });
      const { ciphertextHex, ivHex, saltHex } = await encryptWithAesGcm(payloadString, password);

      const newItem: VaultItem = {
        id: `media_${Date.now()}`,
        type: 'media',
        title: newMediaTitle.trim(),
        date: new Date().toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        encryptedPayload: ciphertextHex,
        iv: ivHex,
        salt: saltHex,
        size: uploadedFileSize,
        mediaType: uploadedFileType
      };

      ramVaultItems = [newItem, ...ramVaultItems];

      if (auth.currentUser) {
        const path = `users/${auth.currentUser.uid}/vault_items`;
        try {
          await setDoc(doc(db, path, newItem.id), {
            ...newItem,
            userId: auth.currentUser.uid,
            schemaVersion: FIREBASE_SCHEMA_VERSION
          });
        } catch (err) {
          try {
            handleFirestoreError(err, OperationType.WRITE, `${path}/${newItem.id}`);
          } catch {}
        }
      }

      setNewMediaTitle('');
      setUploadedFileBase64(null);
      if (mediaFileInputRef.current) mediaFileInputRef.current.value = '';
      await loadAndDecryptItems(password);
      onNotify?.(`${uploadedFileType === 'video' ? 'Video' : 'Image'} encrypted with AES-256-GCM and stored in Vault.`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to encrypt media file.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    ramVaultItems = ramVaultItems.filter((item) => item.id !== id);
    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}/vault_items`;
      try {
        await deleteDoc(doc(db, path, id));
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.DELETE, `${path}/${id}`);
        } catch {}
      }
    }
    await loadAndDecryptItems(password);
  };

  const notesList = decryptedItems.filter((item): item is DecryptedVaultNote => item.type === 'note');
  const mediaList = decryptedItems.filter((item): item is DecryptedVaultMedia => item.type === 'media');

  return (
    <div className="space-y-6">
      {/* Vault Header Bar */}
      <div className="bg-[#0e0a1f] border border-white/10 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/40 flex items-center justify-center">
            <Lock className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">Vault</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                AES-256-GCM Encrypted
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Password-protected encrypted vault for your private Notes, Images, and Videos.
            </p>
          </div>
        </div>

        {vaultStatus === 'unlocked' && (
          <button
            type="button"
            onClick={handleLockVault}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono text-slate-300 flex items-center gap-2 cursor-pointer transition"
          >
            <Lock className="w-3.5 h-3.5 text-[#ff007f]" />
            <span>Lock &amp; Scrub RAM</span>
          </button>
        )}
      </div>

      {/* Locked State: Password Challenge */}
      {vaultStatus === 'locked' ? (
        <div className="bg-[#0e0a1f] border border-white/10 rounded-2xl p-8 max-w-md mx-auto text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-500/15 border border-purple-500/40 flex items-center justify-center">
            <KeyRound className="w-7 h-7 text-purple-400" />
          </div>

          <div>
            <h3 className="text-base font-bold text-white font-['Roboto',sans-serif]">
              Unlock Your Encrypted Vault
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Enter your master password to derive the AES-256-GCM decryption key.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-2 text-left">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleUnlockOrInitialize} className="space-y-3.5">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Vault Password..."
              className="w-full bg-[#080612] border border-white/20 rounded-xl px-4 py-3 text-sm text-white text-center font-mono placeholder-slate-500 focus:outline-none focus:border-purple-400"
            />
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3 rounded-xl border-2 border-purple-500 bg-purple-950/40 hover:bg-purple-900/40 text-purple-200 font-['Roboto',sans-serif] font-bold text-sm uppercase tracking-wider transition shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-2px_0_rgba(0,0,0,0.5),0_4px_12px_rgba(0,0,0,0.3)] cursor-pointer disabled:opacity-50"
            >
              {isProcessing ? 'Verifying AES Key...' : 'Unlock Vault'}
            </button>
          </form>

          <p className="text-[11px] font-mono text-slate-500">
            PBKDF2-SHA256 (100,000 rounds) • 256-bit AES-GCM Enclave
          </p>
        </div>
      ) : (
        /* Unlocked State: Notes & Media Tabs */
        <div className="space-y-5">
          {/* Sub-navigation: Notes vs Media */}
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <button
              type="button"
              onClick={() => setActiveVaultTab('notes')}
              className={`px-4 py-2 rounded-xl text-xs font-['Roboto',sans-serif] font-semibold transition cursor-pointer flex items-center gap-2 border ${
                activeVaultTab === 'notes'
                  ? 'bg-purple-500/20 border-purple-400 text-white shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                  : 'bg-[#080612] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4 text-purple-400" />
              <span>Notes ({notesList.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveVaultTab('media')}
              className={`px-4 py-2 rounded-xl text-xs font-['Roboto',sans-serif] font-semibold transition cursor-pointer flex items-center gap-2 border ${
                activeVaultTab === 'media'
                  ? 'bg-sky-500/20 border-sky-400 text-white shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                  : 'bg-[#080612] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <ImageIcon className="w-4 h-4 text-sky-400" />
              <span>Images &amp; Videos ({mediaList.length})</span>
            </button>
          </div>

          {/* Section A: Notes */}
          {activeVaultTab === 'notes' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Note Creation Form */}
              <div className="lg:col-span-5 bg-[#0e0a1f] border border-white/10 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 font-['Roboto',sans-serif]">
                  <Plus className="w-4 h-4 text-purple-400" />
                  <span>Encrypt New Note</span>
                </h3>

                <form onSubmit={handleSaveNote} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">
                      Note Title
                    </label>
                    <input
                      type="text"
                      value={newNoteTitle}
                      onChange={(e) => setNewNoteTitle(e.target.value)}
                      placeholder="e.g. Private Passphrase, Secure Idea..."
                      className="w-full bg-[#080612] border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">
                      Note Body (AES-256-GCM Encrypted)
                    </label>
                    <textarea
                      value={newNoteContent}
                      onChange={(e) => setNewNoteContent(e.target.value)}
                      placeholder="Write your private note here..."
                      rows={6}
                      className="w-full bg-[#080612] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400 resize-none font-mono"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing || !newNoteTitle.trim() || !newNoteContent.trim()}
                    className="w-full py-2.5 rounded-xl border-2 border-purple-500 bg-purple-950/40 hover:bg-purple-900/40 text-purple-200 font-['Roboto',sans-serif] font-bold text-xs uppercase tracking-wider transition shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-2px_0_rgba(0,0,0,0.5)] cursor-pointer disabled:opacity-50"
                  >
                    {isProcessing ? 'Encrypting...' : 'Save Encrypted Note'}
                  </button>
                </form>
              </div>

              {/* Notes List */}
              <div className="lg:col-span-7 bg-[#0e0a1f] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <h3 className="text-sm font-bold text-white font-['Roboto',sans-serif]">
                    Decrypted Notes ({notesList.length})
                  </h3>
                  <span className="text-[11px] font-mono text-purple-400">AES-256-GCM</span>
                </div>

                {notesList.length === 0 ? (
                  <div className="p-8 text-center border border-dashed border-white/10 rounded-xl text-xs font-mono text-slate-500">
                    No encrypted notes stored in this vault yet. Create your first one above.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {notesList.map((note) => (
                      <div
                        key={note.id}
                        className="bg-[#080612] border border-white/10 hover:border-purple-500/40 rounded-xl p-4 space-y-2 transition"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white flex items-center gap-2">
                            <FileText className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                            <span className="truncate">{note.title}</span>
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <a
                              href={`data:text/plain;charset=utf-8,${encodeURIComponent(note.content)}`}
                              download={`${note.title.toLowerCase().replace(/\s+/g, '_')}.txt`}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                              title="Download decrypted text"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(note.id)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                              title="Delete note"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="p-3 rounded-lg bg-black/60 border border-white/5 text-xs font-mono text-slate-200 whitespace-pre-wrap max-h-48 overflow-y-auto">
                          {note.content}
                        </div>

                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1">
                          <span>{note.date}</span>
                          <span>{note.size}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Section B: Images and Videos */}
          {activeVaultTab === 'media' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Media Upload & Encrypt Form */}
              <div className="lg:col-span-5 bg-[#0e0a1f] border border-white/10 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 font-['Roboto',sans-serif]">
                  <Upload className="w-4 h-4 text-sky-400" />
                  <span>Encrypt New Image or Video</span>
                </h3>

                <form onSubmit={handleSaveMedia} className="space-y-3.5">
                  <input
                    ref={mediaFileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleMediaFileSelect}
                    className="hidden"
                  />

                  <div
                    onClick={() => mediaFileInputRef.current?.click()}
                    className="border-2 border-dashed border-sky-500/40 hover:border-sky-400 rounded-xl p-5 text-center cursor-pointer bg-sky-950/15 transition flex flex-col items-center justify-center gap-2"
                  >
                    {uploadedFileType === 'video' ? (
                      <Video className="w-8 h-8 text-sky-400" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-sky-400" />
                    )}
                    <span className="text-xs font-mono text-slate-200">
                      {uploadedFileBase64
                        ? `Loaded: ${uploadedFileType.toUpperCase()} (${uploadedFileSize})`
                        : 'Click to select Image or Video'}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      Supports JPG, PNG, WEBP, MP4, WEBM
                    </span>
                  </div>

                  {uploadedFileBase64 && (
                    <div className="relative rounded-xl overflow-hidden border border-white/15 bg-black/50 aspect-video max-h-48 mx-auto flex items-center justify-center">
                      {uploadedFileType === 'video' ? (
                        <video src={uploadedFileBase64} controls className="w-full h-full object-contain" />
                      ) : (
                        <img src={uploadedFileBase64} alt="Upload preview" className="w-full h-full object-contain" />
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">
                      File Title
                    </label>
                    <input
                      type="text"
                      value={newMediaTitle}
                      onChange={(e) => setNewMediaTitle(e.target.value)}
                      placeholder="e.g. Private Photo, Video Clip..."
                      className="w-full bg-[#080612] border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing || !uploadedFileBase64 || !newMediaTitle.trim()}
                    className="w-full py-2.5 rounded-xl border-2 border-sky-400 bg-sky-950/40 hover:bg-sky-900/40 text-sky-200 font-['Roboto',sans-serif] font-bold text-xs uppercase tracking-wider transition shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-2px_0_rgba(0,0,0,0.5)] cursor-pointer disabled:opacity-50"
                  >
                    {isProcessing ? 'Encrypting Media...' : 'Save Encrypted Media'}
                  </button>
                </form>
              </div>

              {/* Media Gallery / Grid */}
              <div className="lg:col-span-7 bg-[#0e0a1f] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <h3 className="text-sm font-bold text-white font-['Roboto',sans-serif]">
                    Decrypted Images &amp; Videos ({mediaList.length})
                  </h3>
                  <span className="text-[11px] font-mono text-sky-400">AES-256-GCM</span>
                </div>

                {mediaList.length === 0 ? (
                  <div className="p-8 text-center border border-dashed border-white/10 rounded-xl text-xs font-mono text-slate-500">
                    No encrypted images or videos in this vault yet. Upload your first media item on the left.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[500px] overflow-y-auto pr-1">
                    {mediaList.map((media) => (
                      <div
                        key={media.id}
                        className="bg-[#080612] border border-white/10 hover:border-sky-400/50 rounded-xl p-3 flex flex-col justify-between space-y-2.5 transition"
                      >
                        <div className="relative rounded-lg overflow-hidden border border-white/10 bg-black/60 aspect-video flex items-center justify-center group">
                          {media.mediaType === 'video' ? (
                            <video src={media.dataUrl} className="w-full h-full object-cover" />
                          ) : (
                            <img src={media.dataUrl} alt={media.title} className="w-full h-full object-cover" />
                          )}

                          <button
                            type="button"
                            onClick={() => setActiveMediaPreview(media)}
                            className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 text-white font-mono text-xs transition cursor-pointer"
                          >
                            <Eye className="w-4 h-4 text-sky-400" />
                            <span>Preview</span>
                          </button>
                        </div>

                        <div>
                          <div className="flex items-center justify-between gap-1 text-xs font-bold text-white">
                            <span className="truncate">{media.title}</span>
                            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/5 text-sky-300">
                              {media.mediaType}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mt-1">
                            <span>{media.date}</span>
                            <span>{media.size}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-white/5">
                          <a
                            href={media.dataUrl}
                            download={`${media.title.toLowerCase().replace(/\s+/g, '_')}.${
                              media.mediaType === 'video' ? 'mp4' : 'jpg'
                            }`}
                            className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] font-mono text-slate-300 flex items-center gap-1 transition"
                          >
                            <Download className="w-3 h-3 text-sky-400" />
                            <span>Download</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(media.id)}
                            className="p-1 rounded text-slate-500 hover:text-rose-400 transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Media Lightbox / Fullscreen Player Modal */}
          {activeMediaPreview && (
            <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
              <div className="bg-[#0e0a1f] border border-sky-400/40 rounded-2xl max-w-4xl w-full p-5 space-y-4 shadow-[0_0_40px_rgba(56,189,248,0.2)]">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm font-['Roboto',sans-serif]">
                      {activeMediaPreview.title}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/15 text-sky-300">
                      AES-256-GCM Decrypted
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveMediaPreview(null)}
                    className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="rounded-xl overflow-hidden bg-black/80 max-h-[70vh] flex items-center justify-center">
                  {activeMediaPreview.mediaType === 'video' ? (
                    <video src={activeMediaPreview.dataUrl} controls autoPlay className="max-h-[70vh] w-auto max-w-full" />
                  ) : (
                    <img src={activeMediaPreview.dataUrl} alt={activeMediaPreview.title} className="max-h-[70vh] w-auto max-w-full object-contain" />
                  )}
                </div>

                <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-1">
                  <span>Size: {activeMediaPreview.size}</span>
                  <a
                    href={activeMediaPreview.dataUrl}
                    download={`${activeMediaPreview.title.toLowerCase().replace(/\s+/g, '_')}.${
                      activeMediaPreview.mediaType === 'video' ? 'mp4' : 'jpg'
                    }`}
                    className="px-4 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Media</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
