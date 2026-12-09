'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';
import Mascot from '../components/Mascot';

function InlineEdit({ value, onSave, label, className = '' }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value);
  if (!editing)
    return (
      <>
        <span className={className}>{value}</span>
        <button className="ghost" aria-label={`Edit ${label}`} onClick={() => { setText(value); setEditing(true); }}>Edit</button>
      </>
    );
  const save = async (e) => {
    e.preventDefault();
    if (text.trim() && text.trim() !== value) await onSave(text.trim());
    setEditing(false);
  };
  return (
    <form onSubmit={save} className="inline">
      <input autoFocus aria-label={label} value={text} maxLength={500} onChange={(e) => setText(e.target.value)} />
      <button className="ghost">Save</button>
      <button type="button" className="ghost" onClick={() => setEditing(false)}>Cancel</button>
    </form>
  );
}

export default function Home() {
  const router = useRouter();
  const [lists, setLists] = useState([]);
  const [sel, setSel] = useState(null);
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [confirmDel, setConfirmDel] = useState(false);
  const [newList, setNewList] = useState('');
  const [newItem, setNewItem] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('lists').select('*, items(*)').order('created_at');
    if (error) setErr(error.message);
    else { setLists(data); setSel((s) => (data.some((l) => l.id === s) ? s : data[0]?.id ?? null)); }
    setLoading(false);
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ''));
    load();
  }, [load]);

  const run = async (p) => {
    const { error } = await p;
    setErr(error ? error.message : '');
    await load();
    return error;
  };

  const current = lists.find((l) => l.id === sel);
  const openCount = (l) => l.items.filter((i) => !i.done).length;
  const sorted = current
    ? [...current.items].sort((a, b) => a.done - b.done || a.created_at.localeCompare(b.created_at))
    : [];
  const shown = sorted.filter((i) => filter === 'all' || (filter === 'done') === i.done);

  async function addList(e) {
    e.preventDefault();
    if (!newList.trim()) return;
    const { data, error } = await supabase.from('lists').insert({ name: newList.trim() }).select().single();
    if (error) return setErr(error.message);
    setNewList(''); setSel(data.id); setFilter('all'); await load(); setSel(data.id);
  }
  async function addItem(e) {
    e.preventDefault();
    if (!newItem.trim()) return;
    const text = newItem.trim();
    setNewItem('');
    await run(supabase.from('items').insert({ list_id: sel, text }));
  }
  async function logout() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="shell">
      <header className="top">
        <Mascot size={40} />
        <h1 className="brand">Tasko</h1>
        <span className="muted who">{email}</span>
        <button className="ghost" onClick={logout}>Log out</button>
      </header>
      {err && <p role="alert" className="error banner">{err}</p>}
      <div className="cols">
        <nav className="side" aria-label="Your lists">
          <form onSubmit={addList} className="inline">
            <input aria-label="New list name" placeholder="New list name" maxLength={100} value={newList} onChange={(e) => setNewList(e.target.value)} />
            <button className="primary">Add</button>
          </form>
          {loading ? <p className="muted">Loading…</p> : (
            <ul className="lists">
              {lists.map((l) => (
                <li key={l.id}>
                  <button className={'listbtn' + (l.id === sel ? ' on' : '')} aria-current={l.id === sel} onClick={() => { setSel(l.id); setConfirmDel(false); setFilter('all'); }}>
                    <span>{l.name}</span>
                    <span className="badge" aria-label={`${openCount(l)} open`}>{openCount(l)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!loading && lists.length === 0 && <p className="muted">No lists yet. Name your first one above.</p>}
        </nav>

        <main className="main">
          {!current ? (
            !loading && <p className="muted">Create a list to start adding things to do.</p>
          ) : (
            <>
              <div className="listhead">
                <h2><InlineEdit key={current.id} value={current.name} label="list name" onSave={(name) => run(supabase.from('lists').update({ name }).eq('id', current.id))} /></h2>
                {confirmDel ? (
                  <span className="inline">
                    <span>Delete this list and its {current.items.length} items?</span>
                    <button className="danger" onClick={async () => { setConfirmDel(false); await run(supabase.from('lists').delete().eq('id', current.id)); }}>Yes, delete</button>
                    <button className="ghost" onClick={() => setConfirmDel(false)}>Cancel</button>
                  </span>
                ) : <button className="ghost" onClick={() => setConfirmDel(true)}>Delete list</button>}
              </div>
              <p className="muted">{openCount(current)} open · {current.items.length - openCount(current)} done</p>

              <form onSubmit={addItem} className="inline add">
                <input aria-label="New item" placeholder="Add an item" maxLength={500} value={newItem} onChange={(e) => setNewItem(e.target.value)} />
                <button className="primary">Add item</button>
              </form>

              <div className="filters" role="group" aria-label="Filter items">
                {['all', 'open', 'done'].map((f) => (
                  <button key={f} className={'chip' + (filter === f ? ' on' : '')} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</button>
                ))}
                {current.items.some((i) => i.done) && (
                  <button className="ghost" onClick={() => run(supabase.from('items').delete().eq('list_id', current.id).eq('done', true))}>Clear completed</button>
                )}
              </div>

              <ul className="items">
                {shown.map((i) => (
                  <li key={i.id} className={i.done ? 'done' : ''}>
                    <input type="checkbox" checked={i.done} aria-label={`Mark "${i.text}" as ${i.done ? 'not done' : 'done'}`} onChange={() => run(supabase.from('items').update({ done: !i.done }).eq('id', i.id))} />
                    <InlineEdit key={i.text} value={i.text} label="item text" className="txt" onSave={(text) => run(supabase.from('items').update({ text }).eq('id', i.id))} />
                    <button className="ghost" aria-label={`Delete "${i.text}"`} onClick={() => run(supabase.from('items').delete().eq('id', i.id))}>Delete</button>
                  </li>
                ))}
              </ul>
              {current.items.length === 0 && <p className="muted">This list is empty. Add your first item above.</p>}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
