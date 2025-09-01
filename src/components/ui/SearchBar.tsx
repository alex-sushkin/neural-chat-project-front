'use client';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';

type SearchResult = {
    users: { id: number; username: string; email: string }[];
    conversations: { id: number; title?: string | null }[];
    messages: { id: number; content: string; conversationId: number }[];
};

export default function SearchBar() {
    const [q, setQ] = useState('');
    const [results, setResults] = useState<SearchResult | null>(null);

    useEffect(() => {
        const t = setTimeout(async () => {
            if (!q.trim()) {
                setResults(null);
                return;
            }
            try {
                setResults(
                    await apiRequest<SearchResult>(
                        `/search?q=${encodeURIComponent(q)}`
                    )
                );
            } catch {
                setResults(null);
            }
        }, 300);
        return () => clearTimeout(t);
    }, [q]);

    return (
        <div className="relative">
            <input
                className="w-full border p-2 rounded"
                placeholder="Поиск..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
            />
            {results && (
                <div className="absolute z-10 mt-1 w-full bg-white border rounded shadow p-2 text-sm text-black max-h-72 overflow-auto">
                    {!!results.users.length && (
                        <div className="mb-2">
                            <div className="mb-1">Пользователи</div>
                            {results.users.map((u) => (
                                <div key={u.id} className="px-2 py-1 rounded">
                                    {u.username} ({u.email})
                                </div>
                            ))}
                        </div>
                    )}
                    {!!results.conversations.length && (
                        <div className="mb-2">
                            <div className="text-gray-500 mb-1">Диалоги</div>
                            {results.conversations.map((c) => (
                                <a
                                    key={c.id}
                                    href={`/chat/${c.id}`}
                                    className="block px-2 py-1 hover:bg-gray-50 rounded"
                                >
                                    {c.title || `Диалог #${c.id}`}
                                </a>
                            ))}
                        </div>
                    )}
                    {!!results.messages.length && (
                        <div>
                            <div className="text-gray-500 mb-1">Сообщения</div>
                            {results.messages.map((m) => (
                                <a
                                    key={m.id}
                                    href={`/chat/${m.conversationId}`}
                                    className="block px-2 py-1 hover:bg-gray-50 rounded line-clamp-1"
                                >
                                    {m.content}
                                </a>
                            ))}
                        </div>
                    )}
                    {!results.conversations.length &&
                        !results.messages.length &&
                        !results.users.length && <div>Нет данных</div>}
                </div>
            )}
        </div>
    );
}
