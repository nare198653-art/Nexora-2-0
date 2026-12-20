import React, { useState } from 'react';
import { supabase } from '../supabase';
import { Lock, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react';

interface AuthViewProps {
  onAuthenticated: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  if (!supabase) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md rounded-3xl border border-amber-500/30 bg-slate-900 p-8 text-center">
          <h1 className="text-xl font-bold">Nexora configuration required</h1>
          <p className="mt-3 text-sm text-slate-400">
            Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the Vercel environment.
          </p>
        </div>
      </div>
    );
  }

  const db = supabase;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (mode === 'reset') {
        const { error: resetError } = await db.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/`
        });
        if (resetError) throw resetError;
        setMessage('Password reset instructions sent.');
      } else if (mode === 'register') {
        const { error: signUpError } = await db.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin }
        });
        if (signUpError) throw signUpError;
        setMessage('Check your email to confirm your account.');
      } else {
        const { error: signInError } = await db.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        onAuthenticated();
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <form onSubmit={submit} className="w-full max-w-md rounded-[32px] border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
            <Lock size={24} />
          </div>
          <h1 className="text-2xl font-bold">{mode === 'login' ? 'Sign in to Nexora' : mode === 'register' ? 'Create your Nexora account' : 'Reset password'}</h1>
        </div>
        {error && <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</div>}
        {message && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">{message}</div>}
        <label className="mb-4 block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-slate-400">Email</span>
          <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950 px-4">
            <Mail size={16} className="text-slate-500" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent px-3 py-4 text-sm outline-none" />
          </div>
        </label>
        {mode !== 'reset' && (
          <label className="mb-6 block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-slate-400">Password</span>
            <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950 px-4">
              <Lock size={16} className="text-slate-500" />
              <input type={showPassword ? 'text' : 'password'} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent px-3 py-4 text-sm outline-none" />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="text-slate-500">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>
        )}
        <button disabled={busy} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-4 text-sm font-bold text-slate-950 disabled:opacity-60">
          {busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Send reset link'} <ArrowRight size={16} />
        </button>
        <div className="mt-5 flex flex-col gap-2 text-center text-sm text-slate-400">
          {mode !== 'login' && <button type="button" onClick={() => setMode('login')} className="hover:text-white">Back to sign in</button>}
          {mode === 'login' && (
            <>
              <button type="button" onClick={() => setMode('register')} className="hover:text-white">Create an account</button>
              <button type="button" onClick={() => setMode('reset')} className="hover:text-white">Forgot password?</button>
            </>
          )}
        </div>
      </form>
    </div>
  );
};
