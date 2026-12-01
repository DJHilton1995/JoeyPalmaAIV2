import React, { useState } from 'react';
import { User, LogIn, ArrowRight, UserPlus, Sparkles, AlertCircle, X } from 'lucide-react';
import {
  auth,
  googleProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from '../firebase';
import { signInWithPopup } from 'firebase/auth';
import { OFFICIAL_JOEY_AVATAR } from '../lib/joeyUnifiedRenderer';

interface OpeningProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueAsGuest: (profileName?: string) => void;
  onAuthenticated: (user: any) => void;
}

export default function OpeningProfileModal({
  isOpen,
  onClose,
  onContinueAsGuest,
  onAuthenticated
}: OpeningProfileModalProps) {
  const [mode, setMode] = useState<'menu' | 'create_account' | 'sign_in_email'>('menu');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      onAuthenticated(result.user);
      onClose();
    } catch (err: any) {
      console.warn('Google sign-in:', err);
      setErrorMessage(err.message || 'Failed to sign in with Google.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please provide an email and password.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const userCred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (displayName.trim()) {
        await updateProfile(userCred.user, { displayName: displayName.trim() });
      }
      onAuthenticated(userCred.user);
      onClose();
    } catch (err: any) {
      // If Firebase Auth domain isn't reachable or email exists, give clear feedback or fallback to custom profile
      if (err.code === 'auth/email-already-in-use') {
        setErrorMessage('This email already has an account. Please sign in instead.');
      } else {
        setErrorMessage(err.message || 'Account registration failed.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please provide email and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const userCred = await signInWithEmailAndPassword(auth, email.trim(), password);
      onAuthenticated(userCred.user);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#0b0818] border border-[#00f0ff]/30 rounded-3xl max-w-lg w-full p-6 md:p-8 space-y-6 shadow-[0_0_50px_rgba(0,240,255,0.15)] relative overflow-hidden">
        {/* Decorative Neon Accents */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#ff007f]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#00f0ff]/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header with Joey Avatar */}
        <div className="text-center space-y-3 relative">
          <div className="relative w-20 h-20 mx-auto rounded-2xl overflow-hidden border-2 border-[#00f0ff] shadow-[0_0_25px_rgba(255,0,127,0.35)]">
            <img
              src={OFFICIAL_JOEY_AVATAR}
              alt="Joey Palma"
              className="w-full h-full object-cover object-center scale-105"
            />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-white font-['Roboto',sans-serif]">
              Welcome to Joey Palma AI
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-sm mx-auto font-['Roboto',sans-serif]">
              Create your profile to save conversation histories, build your Image Library, and unlock your encrypted Vault.
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Option 1: Main 3-Button Opening Menu */}
        {mode === 'menu' && (
          <div className="space-y-4 pt-2">
            {/* 1. Purple Button: Create an Account */}
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                setMode('create_account');
              }}
              className="w-full py-4 px-5 rounded-2xl border-2 border-purple-500 bg-purple-950/30 hover:bg-purple-900/40 text-purple-200 font-['Roboto',sans-serif] font-bold text-sm md:text-base tracking-wide transition flex items-center justify-between shadow-[inset_0_2px_0_rgba(255,255,255,0.4),inset_0_-3px_0_rgba(0,0,0,0.6),0_6px_20px_rgba(168,85,247,0.3)] cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-400 flex items-center justify-center">
                  <UserPlus className="w-4 h-4 text-purple-300" />
                </div>
                <span>Create an Account</span>
              </div>
              <ArrowRight className="w-4 h-4 text-purple-300 group-hover:translate-x-1 transition" />
            </button>

            {/* 2. Light Blue Button: Log into Account with Google */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
              className="w-full py-4 px-5 rounded-2xl border-2 border-sky-400 bg-sky-950/30 hover:bg-sky-900/40 text-sky-200 font-['Roboto',sans-serif] font-bold text-sm md:text-base tracking-wide transition flex items-center justify-between shadow-[inset_0_2px_0_rgba(255,255,255,0.4),inset_0_-3px_0_rgba(0,0,0,0.6),0_6px_20px_rgba(56,189,248,0.3)] cursor-pointer group disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-sky-400/20 border border-sky-300 flex items-center justify-center">
                  <LogIn className="w-4 h-4 text-sky-300" />
                </div>
                <span>Log into Account with Google</span>
              </div>
              <ArrowRight className="w-4 h-4 text-sky-300 group-hover:translate-x-1 transition" />
            </button>

            {/* 3. Blue Button: Continue without Account */}
            <button
              type="button"
              onClick={() => {
                onContinueAsGuest();
                onClose();
              }}
              className="w-full py-4 px-5 rounded-2xl border-2 border-blue-600 bg-blue-950/30 hover:bg-blue-900/40 text-blue-200 font-['Roboto',sans-serif] font-bold text-sm md:text-base tracking-wide transition flex items-center justify-between shadow-[inset_0_2px_0_rgba(255,255,255,0.4),inset_0_-3px_0_rgba(0,0,0,0.6),0_6px_20px_rgba(37,99,235,0.3)] cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-400 flex items-center justify-center">
                  <User className="w-4 h-4 text-blue-300" />
                </div>
                <span>Continue without Account</span>
              </div>
              <ArrowRight className="w-4 h-4 text-blue-300 group-hover:translate-x-1 transition" />
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setMode('sign_in_email');
                }}
                className="text-xs text-slate-400 hover:text-white underline cursor-pointer font-['Roboto',sans-serif]"
              >
                Already have an email account? Sign In
              </button>
            </div>
          </div>
        )}

        {/* Option 2: Create Account Form */}
        {mode === 'create_account' && (
          <form onSubmit={handleCreateAccount} className="space-y-4 pt-1">
            <div className="space-y-1">
              <label className="text-xs font-['Roboto',sans-serif] text-slate-300 font-semibold">
                Your Name / Nickname
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Boss, Alex, Dave"
                className="w-full bg-[#070510] border border-purple-500/50 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-['Roboto',sans-serif] text-slate-300 font-semibold">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                required
                className="w-full bg-[#070510] border border-purple-500/50 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-['Roboto',sans-serif] text-slate-300 font-semibold">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                className="w-full bg-[#070510] border border-purple-500/50 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl border-2 border-purple-500 bg-purple-950/40 hover:bg-purple-900/40 text-purple-200 font-['Roboto',sans-serif] font-bold text-sm tracking-wide transition shadow-[inset_0_2px_0_rgba(255,255,255,0.4),inset_0_-3px_0_rgba(0,0,0,0.6),0_6px_20px_rgba(168,85,247,0.3)] cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Creating Profile...' : 'Complete Account Registration'}
            </button>

            <div className="flex items-center justify-between text-xs font-['Roboto',sans-serif] text-slate-400 pt-1">
              <button
                type="button"
                onClick={() => setMode('menu')}
                className="hover:text-white underline cursor-pointer"
              >
                ← Back to Options
              </button>
              <button
                type="button"
                onClick={() => setMode('sign_in_email')}
                className="hover:text-purple-300 underline cursor-pointer"
              >
                Sign In with Email
              </button>
            </div>
          </form>
        )}

        {/* Option 3: Sign In with Email Form */}
        {mode === 'sign_in_email' && (
          <form onSubmit={handleEmailSignIn} className="space-y-4 pt-1">
            <div className="space-y-1">
              <label className="text-xs font-['Roboto',sans-serif] text-slate-300 font-semibold">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                required
                className="w-full bg-[#070510] border border-sky-400/50 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-['Roboto',sans-serif] text-slate-300 font-semibold">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full bg-[#070510] border border-sky-400/50 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl border-2 border-sky-400 bg-sky-950/40 hover:bg-sky-900/40 text-sky-200 font-['Roboto',sans-serif] font-bold text-sm tracking-wide transition shadow-[inset_0_2px_0_rgba(255,255,255,0.4),inset_0_-3px_0_rgba(0,0,0,0.6),0_6px_20px_rgba(56,189,248,0.3)] cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Signing In...' : 'Sign Into Account'}
            </button>

            <div className="flex items-center justify-between text-xs font-['Roboto',sans-serif] text-slate-400 pt-1">
              <button
                type="button"
                onClick={() => setMode('menu')}
                className="hover:text-white underline cursor-pointer"
              >
                ← Back to Options
              </button>
              <button
                type="button"
                onClick={() => setMode('create_account')}
                className="hover:text-purple-300 underline cursor-pointer"
              >
                Need an account? Register
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
