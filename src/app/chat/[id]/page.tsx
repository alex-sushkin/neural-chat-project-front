'use client';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { apiRequest, getCurrentUserId } from '../../../lib/api';
import { getSocket } from '../../../lib/socket';

type Message = { id: number; content: string; isAI: boolean; createdAt: string; sender: { id: number; username: string } };

export default function ChatPage() {
  const params = useParams();
  const id = Number(params?.id);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [useHistory, setUseHistory] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');
  const me = getCurrentUserId();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiRequest<Message[]>(`/conversations/${id}/messages`).then(setMessages);
    const s = getSocket();
    s.emit('join:conversation', id);
    s.on('message:new', (m: Message) => {
      if (m && (m as any).conversationId === id) setMessages((prev) => [...prev, m]);
    });
    s.on('message:updated', (m: Message) => {
      setMessages((prev) => prev.map((x) => (x.id === (m as any).id ? { ...x, ...m } : x)));
    });
    s.on('message:deleted', (payload: any) => {
      setMessages((prev) => prev.filter((x) => x.id !== payload.id));
    });
    return () => {
      s.emit('leave:conversation', id);
      s.off('message:new');
      s.off('message:updated');
      s.off('message:deleted');
    };
  }, [id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!input.trim()) return;
    const m = await apiRequest<Message>(`/conversations/${id}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content: input }),
    });
    setInput('');
    setMessages((prev) => [...prev, m]);
  };

  const askAI = async () => {
    const res = await apiRequest<{ answer: string; aiMessage: Message }>(`/conversations/${id}/ai`, {
      method: 'POST',
      body: JSON.stringify({ prompt: aiPrompt, useHistory }),
    });
    setAiOpen(false);
    setAiPrompt('');
    setMessages((prev) => [...prev, res.aiMessage]);
  };

  const startEdit = (m: Message) => { setEditingId(m.id); setEditingText(m.content); };
  const saveEdit = async () => {
    if (!editingId) return;
    const updated = await apiRequest<Message>(`/conversations/${id}/messages/${editingId}`, { method: 'PUT', body: JSON.stringify({ content: editingText }) });
    setMessages((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    setEditingId(null); setEditingText('');
  };
  const removeMsg = async (messageId: number) => {
    await apiRequest(`/conversations/${id}/messages/${messageId}`, { method: 'DELETE' });
    setMessages((prev) => prev.filter((x) => x.id !== messageId));
  };

  return (
    <div className="flex h-screen">
      <aside className="w-80 border-r p-3 space-y-2 hidden md:block">
        <div className="font-semibold">Диалоги</div>
      </aside>
      <main className="flex-1 flex flex-col">
        <header className="border-b p-3 flex items-center justify-between">
          <div className="font-semibold">Чат #{id}</div>
          <div className="flex items-center gap-2">
            <button className="border px-3 py-1 rounded" onClick={() => setAiOpen(true)}>Обратиться к ИИ</button>
          </div>
        </header>
        <section className="flex-1 overflow-auto p-3 space-y-2">
          {messages.map((m) => (
            <div key={m.id} className={`max-w-[70%] ${m.isAI ? 'bg-purple-50 border-purple-200' : 'bg-gray-50 border-gray-200'} border p-2 rounded`}>
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">{m.isAI ? 'AI' : m.sender?.username || 'Вы'}</div>
                {!m.isAI && me && (
                  <div className="text-xs text-gray-400 flex gap-2">
                    <button className="hover:underline" onClick={() => startEdit(m)}>Ред.</button>
                    <button className="hover:underline" onClick={() => removeMsg(m.id)}>Удалить</button>
                  </div>
                )}
              </div>
              {editingId === m.id ? (
                <div className="mt-1 flex gap-2">
                  <input className="flex-1 border p-1 rounded" value={editingText} onChange={(e) => setEditingText(e.target.value)} />
                  <button className="border px-2 rounded" onClick={saveEdit}>OK</button>
                  <button className="border px-2 rounded" onClick={() => { setEditingId(null); setEditingText(''); }}>Отмена</button>
                </div>
              ) : (
                <div className="mt-1">{m.content}</div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </section>
        <footer className="border-t p-3 flex gap-2">
          <input className="flex-1 border p-2 rounded" placeholder="Сообщение" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
          <button className="border px-3 py-1 rounded" onClick={send}>Отправить</button>
        </footer>
      </main>

      {aiOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white w-full max-w-lg p-4 rounded space-y-2">
            <div className="font-semibold">Вопрос к ИИ</div>
            <textarea className="w-full h-40 border p-2 rounded" value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={useHistory} onChange={(e) => setUseHistory(e.target.checked)} />
              Отправить историю чата целиком
            </label>
            <div className="flex justify-end gap-2">
              <button className="border px-3 py-1 rounded" onClick={() => setAiOpen(false)}>Отмена</button>
              <button className="bg-black text-white px-3 py-1 rounded" onClick={askAI}>Спросить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


