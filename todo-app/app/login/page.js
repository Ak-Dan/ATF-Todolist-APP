'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import Mascot from '../../components/Mascot';

// Shown on the "Use demo account" button; matches the judges' test account in the README.
const DEMO = { email: 'judge@example.com', password: 'JudgePass123!' };

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const signup = mode === 'signup';

  async function authenticate(creds, isSignup) {
    setMsg({ type: '', text: '' });
    if (!creds.email.trim() || !creds.password) return setMsg({ type: 'error', text: 'Enter both your email and password.' });
    if (isSignup && creds.password.length < 6) return setMsg({ type: 'error', text: 'Use a password with at least 6 characters.' });
    setBusy(true);
    const c = { email: creds.email.trim(), password: creds.password };
    const { data, error } = isSignup ? await supabase.auth.signUp(c) : await supabase.auth.signInWithPassword(c);
    setBusy(false);
    if (error) {
      const m = error.message.toLowerCase();
      const text = m.includes('already registered') ? 'An account with this email already exists. Log in instead.'
        : m.includes('invalid login') ? 'Wrong email or password.'
        : m.includes('valid email') || m.includes('invalid') ? 'Enter a valid email address.'
        : error.message;
      return setMsg({ type: 'error', text });
    }
    if (isSignup && data.user && data.user.identities?.length === 0)
      return setMsg({ type: 'error', text: 'An account with this email already exists. Log in instead.' });
    if (!data.session) return setMsg({ type: 'info', text: 'Check your inbox to confirm your email, then log in.' });
    router.push('/');
    router.refresh();
  }

  const submit = (e) => { e.preventDefault(); authenticate({ email, password }, signup); };
  const useDemo = () => { setEmail(DEMO.email); setPassword(DEMO.password); authenticate(DEMO, false); };

  return (
    <main className="auth">
      <header className="hero">
        <Mascot size={110} />
        <h1>Tasko</h1>
      </header>
      <section className="authbody">
        <h2>{signup ? 'Join Tasko' : 'Welcome back'}</h2>
        <p className="sub">{signup ? 'Create an account to start your lists.' : 'Log in to see your lists.'}</p>
        <form onSubmit={submit} noValidate>
          <div className="field">
            <label className="lbl" htmlFor="email">Email</label>
            <input id="email" type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label className="lbl" htmlFor="password">Password</label>
            <input id="password" type="password" placeholder="At least 6 characters" autoComplete={signup ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {msg.text && <p role="alert" className={msg.type === 'error' ? 'error' : 'info'}>{msg.text}</p>}
          <button className="primary big" disabled={busy}>{busy ? 'One moment…' : signup ? 'Sign up' : 'Log in'}</button>
        </form>
        <p className="switch">
          {signup ? 'Already have an account? ' : 'New here? '}
          <button type="button" className="link" onClick={() => { setMode(signup ? 'login' : 'signup'); setMsg({ type: '', text: '' }); }}>
            {signup ? 'Log in' : 'Create an account'}
          </button>
        </p>
        <button type="button" className="secondary demo" onClick={useDemo} disabled={busy}>Use demo account</button>
      </section>
    </main>
  );
}
