'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';

type Conversation = { id: number; title?: string | null; messages: { content: string }[] };

export default function Sidebar() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    apiRequest<Conversation[]>('/conversations')
      .then(setConversations)
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <div className="space-y-2">
      {err && <p className="text-red-500 text-sm">{err}</p>}
      <ul className="space-y-1">
        {conversations.map((c) => (
          <li key={c.id}>
            <Link className="block hover:bg-gray-100 p-2 rounded" href={`/chat/${c.id}`}>
              <div className="text-sm text-gray-600">{c.title || 'Диалог'}</div>
              <div className="text-xs text-gray-400 line-clamp-1">{c.messages?.[0]?.content || ''}</div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}


