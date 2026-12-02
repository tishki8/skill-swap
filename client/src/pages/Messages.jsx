import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import usePolling from '../hooks/usePolling';
import ErrorMessage from '../components/ErrorMessage';

const LIST_POLL_MS = 5000;
const THREAD_POLL_MS = 3000;

export default function Messages() {
  const { id } = useParams();
  const { user } = useAuth();
  const [conversations, setConversations] = useState(null);
  const [error, setError] = useState('');

  const loadConversations = useCallback(async (isActive) => {
    try {
      const { data } = await api.get('/conversations');
      if (!isActive()) return;
      setConversations(data.conversations);
      setError('');
    } catch (err) {
      if (isActive()) setError(getErrorMessage(err));
    }
  }, []);
  usePolling(loadConversations, LIST_POLL_MS);

  const otherPerson = (conversation) => conversation.participants.find((p) => p._id !== user._id);
  const current = conversations?.find((c) => c._id === id);

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Messages</h1>
      <ErrorMessage message={error} />
      <div className="grid gap-4 md:grid-cols-[16rem_1fr]">
        <nav className="card flex flex-col gap-1 self-start">
          {!conversations && <p>Loading…</p>}
          {conversations?.length === 0 && (
            <p className="text-sm">No conversations yet. Start one from a listing or a match.</p>
          )}
          {conversations?.map((c) => (
            <Link key={c._id} to={`/messages/${c._id}`}
              className={`rounded-md px-3 py-2 text-sm ${c._id === id ? 'bg-indigo-100 font-semibold' : 'hover:bg-slate-100'}`}>
              {otherPerson(c)?.name}
              <span className="block text-xs font-normal text-slate-500">{new Date(c.lastMessageAt).toLocaleString()}</span>
            </Link>
          ))}
        </nav>

        {id
          // key={id}: switching conversations starts a fresh thread and poller.
          ? <Thread key={id} id={id} myId={user._id} title={current && otherPerson(current)?.name} />
          : <p className="card">Select a conversation.</p>}
      </div>
    </section>
  );
}

function Thread({ id, myId, title }) {
  const [messages, setMessages] = useState(null);
  const [text, setText] = useState('');
  const [loadError, setLoadError] = useState('');
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadMessages = useCallback(async (isActive) => {
    try {
      const { data } = await api.get(`/conversations/${id}/messages`);
      if (!isActive()) return;
      setMessages(data.messages);
      setLoadError('');
    } catch (err) {
      if (isActive()) setLoadError(getErrorMessage(err));
    }
  }, [id]);
  usePolling(loadMessages, THREAD_POLL_MS);

  // Scroll to the newest message only when the count changes, so polling does
  // not keep pulling the view down while someone reads older messages.
  const count = messages?.length;
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'nearest' });
  }, [count]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setSendError('');
    try {
      const { data } = await api.post(`/conversations/${id}/messages`, { text });
      // Show it immediately instead of waiting for the next poll.
      setMessages((list) => [...(list || []), data.message]);
      setText('');
    } catch (err) {
      setSendError(getErrorMessage(err));
    }
    setSending(false);
  }

  return (
    <div className="card flex flex-col gap-3">
      <h2 className="font-semibold">{title || 'Conversation'}</h2>
      <ErrorMessage message={loadError || sendError} />
      <ul className="flex h-96 flex-col gap-2 overflow-y-auto">
        {!messages && !loadError && <li>Loading…</li>}
        {messages?.length === 0 && <li className="text-sm text-slate-500">No messages yet. Say hello!</li>}
        {messages?.map((m) => {
          const mine = m.sender?._id === myId;
          return (
            <li key={m._id} className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${mine ? 'self-end bg-indigo-600 text-white' : 'self-start bg-slate-100'}`}>
              {/* React escapes this text, so a message cannot inject HTML. */}
              <p className="whitespace-pre-wrap break-words">{m.text}</p>
              <p className="mt-1 text-xs opacity-70">{new Date(m.createdAt).toLocaleString()}</p>
            </li>
          );
        })}
        <li ref={bottomRef} />
      </ul>
      <form onSubmit={send} className="flex gap-2">
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Type a message" aria-label="Message" />
        <button className="btn" disabled={sending || !text.trim()}>Send</button>
      </form>
    </div>
  );
}
