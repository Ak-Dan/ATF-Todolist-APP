'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const signup = mode === 'signup';

  async function submit(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    if (!email.trim() || !password) return setMsg({ type: 'error', text: 'Enter both your email and password.' });
    if (signup && password.length < 6) return setMsg({ type: 'error', text: 'Use a password with at least 6 characters.' });
    setBusy(true);
    const creds = { email: email.trim(), password };
    const { data, error } = signup ? await supabase.auth.signUp(creds) : await supabase.auth.signInWithPassword(creds);
    setBusy(false);
    if (error) {
      const m = error.message.toLowerCase();
      const text = m.includes('already registered') ? 'An account with this email already exists. Log in instead.'
        : m.includes('invalid login') ? 'Wrong email or password.'
        : m.includes('valid email') || m.includes('invalid') ? 'Enter a valid email address.'
        : error.message;
      return setMsg({ type: 'error', text });
    }
    if (signup && data.user && data.user.identities?.length === 0)
      return setMsg({ type: 'error', text: 'An account with this email already exists. Log in instead.' });
    if (!data.session) return setMsg({ type: 'info', text: 'Check your inbox to confirm your email, then log in.' });
    router.push('/');
    router.refresh();
  }

  return (
    <main className="auth">
      <h1 className="brand">Tally</h1>
      <p className="muted">Lists that follow you from phone to desktop.</p>
      <form onSubmit={submit} noValidate className="card">
        <h2>{signup ? 'Create your account' : 'Log in'}</h2>
        <label>Email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>Password
          <input type="password" autoComplete={signup ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {msg.text && <p role="alert" className={msg.type === 'error' ? 'error' : 'info'}>{msg.text}</p>}
        <button className="primary" disabled={busy}>{busy ? 'One moment…' : signup ? 'Sign up' : 'Log in'}</button>
        <button type="button" className="link" onClick={() => { setMode(signup ? 'login' : 'signup'); setMsg({ type: '', text: '' }); }}>
          {signup ? 'Already have an account? Log in' : 'New here? Create an account'}
        </button>
      </form>
    </main>
  );
}
