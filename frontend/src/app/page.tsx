"use client";

import { FormEvent, KeyboardEvent, ReactElement, ReactNode, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUp, Check, ChevronDown, Copy, Menu, MessageSquarePlus, Moon, MoreHorizontal, PanelLeftClose, Plus, Search, Sparkles, Sun, X } from "lucide-react";

type Message = { role: "user" | "ai"; content: string };
type Session = { id: string; title: string; updated: number };
const STORAGE = "xander.sessions.v1";
const newId = () => crypto.randomUUID();

function MarkdownCode({ children }: { children: ReactNode }) {
  const codeNode = Array.isArray(children) ? children[0] : children;
  const code = codeNode && typeof codeNode === "object" && "props" in codeNode
    ? String((codeNode as ReactElement<{ children?: ReactNode }>).props.children ?? "")
    : String(codeNode ?? "");
  const [copied, setCopied] = useState(false);
  async function copyCode() {
    try { await navigator.clipboard.writeText(code); setCopied(true); window.setTimeout(() => setCopied(false), 1400); } catch { /* Clipboard access can be unavailable in non-secure contexts. */ }
  }
  return <div className="code-block"><button type="button" onClick={() => void copyCode()} aria-label="Copy code">{copied ? <Check size={13}/> : <Copy size={13}/>} {copied ? "Copied" : "Copy"}</button><pre>{children}</pre></div>;
}

export default function Home() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dark, setDark] = useState(false);
  const [sidebar, setSidebar] = useState(true);
  const [filter, setFilter] = useState("");
  const [ready, setReady] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const skipHistoryRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      let savedSessions: Session[] = [];
      try { savedSessions = JSON.parse(localStorage.getItem(STORAGE) || "[]") as Session[]; } catch { localStorage.removeItem(STORAGE); }
      setSessions(savedSessions);
      if (savedSessions[0]) setActiveId(savedSessions[0].id);
      setDark(localStorage.getItem("xander.theme") === "dark");
      setReady(true);
    });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(STORAGE, JSON.stringify(sessions)); }, [sessions, ready]);
  useEffect(() => { if (!ready) return; document.documentElement.dataset.theme = dark ? "dark" : "light"; localStorage.setItem("xander.theme", dark ? "dark" : "light"); }, [dark, ready]);
  useEffect(() => { if (!activeId || skipHistoryRef.current) { skipHistoryRef.current = false; return; } let cancelled = false; fetch(`/api/history?session_id=${encodeURIComponent(activeId)}`).then(async r => { const data = await r.json(); if (!r.ok) throw new Error(data.detail || "Could not load this conversation."); if (!cancelled) setMessages(Array.isArray(data.messages) ? data.messages : []); }).catch(e => { if (!cancelled) setError(e.message); }); return () => { cancelled = true; }; }, [activeId]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, loading]);

  function startNew() { setActiveId(""); setMessages([]); setInput(""); setError(""); inputRef.current?.focus(); }
  function openConversation(id: string) { setMessages([]); setError(""); setActiveId(id); }
  async function send(e?: FormEvent) {
    e?.preventDefault(); const query = input.trim(); if (!query || loading) return;
    const id = activeId || newId();
    if (!activeId) { skipHistoryRef.current = true; setActiveId(id); setSessions(s => [{ id, title: query.slice(0, 48), updated: Date.now() }, ...s]); }
    else setSessions(s => s.map(item => item.id === id ? { ...item, updated: Date.now() } : item).sort((a,b) => b.updated-a.updated));
    setInput(""); setError(""); setMessages(prev => [...prev, { role: "user", content: query }]); setLoading(true);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, session_id: id }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.detail || "The assistant could not respond. Please try again.");
      setMessages(prev => [...prev, { role: "ai", content: data.answer }]);
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setLoading(false); }
  }
  function onKey(e: KeyboardEvent<HTMLTextAreaElement>) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }
  const filtered = sessions.filter(s => s.title.toLowerCase().includes(filter.toLowerCase()));

  return <main className="app-shell">
    {sidebar && <aside className="sidebar">
      <div className="brand-row"><div className="brand-mark"><Sparkles size={17}/></div><span className="brand-name">xander</span><span className="brand-tag">AI</span><button className="icon-btn collapse" aria-label="Hide sidebar" onClick={() => setSidebar(false)}><PanelLeftClose size={17}/></button></div>
      <button className="new-chat" onClick={startNew}><MessageSquarePlus size={16}/><span>New conversation</span><span className="shortcut">⌘ K</span></button>
      <div className="search-wrap"><Search size={15}/><input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Search conversations" aria-label="Search conversations"/></div>
      <div className="history-list">{filtered.length > 0 && <section><div className="section-label">Conversations</div>{filtered.map(s => <button key={s.id} className={`history-item ${activeId===s.id ? "selected" : ""}`} onClick={() => openConversation(s.id)}><span className="history-dot"/><span className="history-title">{s.title}</span><MoreHorizontal className="history-more" size={16}/></button>)}</section>}{!filtered.length && <p className="empty-history">Your conversations will appear here.</p>}</div>
      <div className="sidebar-bottom"><div className="profile"><div className="avatar">A</div><div className="profile-copy"><strong>Alex Morgan</strong><span>Personal workspace</span></div><MoreHorizontal size={18} className="profile-more"/></div></div>
    </aside>}
    <section className="main-panel">
      <header className="topbar"><div className="topbar-left">{!sidebar && <button className="icon-btn" aria-label="Show sidebar" onClick={() => setSidebar(true)}><Menu size={18}/></button>}<button className="model-switch">Xander <span className="model-pill">Assistant</span><ChevronDown size={15}/></button></div><div className="topbar-right"><span className="status"><i/> All systems normal</span><button className="icon-btn theme-toggle" aria-label="Toggle theme" onClick={() => setDark(v => !v)}>{dark ? <Sun size={17}/> : <Moon size={17}/>}</button></div></header>
      <div className={`conversation ${messages.length ? "has-messages" : ""}`}>
        {messages.length === 0 ? <div className="welcome"><div className="welcome-symbol"><Sparkles size={22}/></div><div className="eyebrow">YOUR AI WORKSPACE</div><h1>A little clarity<br/><em>goes a long way.</em></h1><p>Ask a question, explore an idea, or get help<br className="desktop-break"/> moving something forward.</p><div className="suggestions"><button onClick={() => setInput("What can you help me with?")}><span className="suggestion-icon amber">✳</span><span><strong>Explore an idea</strong><small>Turn a thought into a plan</small></span><Plus size={15}/></button><button onClick={() => setInput("Help me write a clear, thoughtful email.")}><span className="suggestion-icon lavender">↗</span><span><strong>Write something</strong><small>Find the right words</small></span><Plus size={15}/></button><button onClick={() => setInput("Summarize the key points in this text: ")}><span className="suggestion-icon mint">≋</span><span><strong>Make sense of it</strong><small>Summarize what matters</small></span><Plus size={15}/></button></div></div> : <div className="message-list">{messages.map((m,i) => <article className={`message ${m.role}`} key={`${activeId}-${i}`}><div className="message-label">{m.role === "ai" ? <><span className="mini-mark"><Sparkles size={12}/></span> Xander</> : "You"}</div><div className="message-body">{m.role === "ai" ? <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ pre: ({ children }) => <MarkdownCode>{children}</MarkdownCode> }}>{m.content}</ReactMarkdown> : <p>{m.content}</p>}</div></article>)}{loading && <article className="message ai"><div className="message-label"><span className="mini-mark"><Sparkles size={12}/></span> Xander</div><div className="thinking"><span/><span/><span/> <small>Thinking</small></div></article>}<div ref={endRef}/></div>}
      </div>
      <div className="composer-area"><form className="composer" onSubmit={send}><textarea ref={inputRef} rows={1} value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKey} placeholder="Message Xander…" aria-label="Message Xander"/><div className="composer-tools"><span className="input-hint"><span className="sparkle-tiny">✳</span> Thoughtful answers, grounded in your workspace</span><div className="send-actions"><button type="button" className="icon-btn attach" aria-label="Add context"><Plus size={17}/></button><button type="submit" className="send-btn" aria-label="Send message" disabled={!input.trim() || loading}><ArrowUp size={17}/></button></div></div></form><div className="composer-note">Xander can make mistakes. Check important information.</div>{error && <div className="error-banner" role="alert"><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss error"><X size={14}/></button></div>}</div>
      <div className="mobile-new"><button onClick={startNew}><MessageSquarePlus size={17}/> New chat</button></div>
    </section>
  </main>;
}
