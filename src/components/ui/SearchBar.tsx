'use client';
import { useEffect, useState } from 'react';
import { Input, Card, CardBody, Avatar, Button, Spinner } from '@heroui/react';
import { apiRequest } from '../../lib/api';
import { useRouter } from 'next/navigation';

type SearchResult = {
    users: { id: number; username: string; email: string }[];
    conversations: { id: number; title?: string | null }[];
    messages: { id: number; content: string; conversationId: number }[];
};

export default function SearchBar() {
    const [q, setQ] = useState('');
    const [results, setResults] = useState<SearchResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [creating, setCreating] = useState<number | null>(null);
    const router = useRouter();

    useEffect(() => {
        const t = setTimeout(async () => {
            if (!q.trim()) {
                setResults(null);
                return;
            }
            setLoading(true);
            try {
                setResults(
                    await apiRequest<SearchResult>(
                        `/search?q=${encodeURIComponent(q)}`
                    )
                );
            } catch {
                setResults(null);
            } finally {
                setLoading(false);
            }
        }, 300);
        return () => clearTimeout(t);
    }, [q]);

    const createConversation = async (userId: number) => {
        if (creating === userId) return;
        setCreating(userId);
        try {
            const conversation = await apiRequest<{ id: number }>(
                '/conversations/direct',
                {
                    method: 'POST',
                    body: JSON.stringify({ otherUserId: userId }),
                }
            );
            router.push(`/chat/${conversation.id}`);
            setQ('');
            setResults(null);
        } catch (error) {
            console.error('Error creating conversation:', error);
        } finally {
            setCreating(null);
        }
    };

    return (
        <div className="relative">
            <Input
                placeholder="Поиск пользователей, диалогов или сообщений..."
                value={q}
                onValueChange={setQ}
                size="sm"
                className="w-full"
                endContent={loading && <Spinner size="sm" />}
                classNames={{
                    inputWrapper:
                        'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600',
                    input: 'text-gray-900 dark:text-gray-100',
                }}
            />
            {results && (
                <div className="absolute z-50 mt-2 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg max-h-96 overflow-auto">
                    {!!results.users.length && (
                        <div className="p-2">
                            <div className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2 px-2">
                                ПОЛЬЗОВАТЕЛИ
                            </div>
                            <div className="space-y-1">
                                {results.users.map((u) => (
                                    <Card
                                        key={u.id}
                                        className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600"
                                        isPressable
                                    >
                                        <CardBody className="flex-row items-center gap-3 p-3">
                                            <Avatar
                                                name={u.username}
                                                size="sm"
                                                className="bg-blue-500 text-white"
                                            />
                                            <div className="flex-1">
                                                <div className="font-medium text-gray-900 dark:text-gray-100">
                                                    {u.username}
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                    {u.email}
                                                </div>
                                            </div>
                                            <Button
                                                size="sm"
                                                variant="flat"
                                                color="primary"
                                                onPress={() =>
                                                    createConversation(u.id)
                                                }
                                                isLoading={creating === u.id}
                                                disabled={creating !== null}
                                                className="bg-blue-50 dark:bg-blue-900 text-blue-600 dark:text-blue-300"
                                            >
                                                Написать
                                            </Button>
                                        </CardBody>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}
                    {!!results.conversations.length && (
                        <div className="p-2">
                            <div className="text-xs font-semibold text-gray-600 mb-2 px-2">
                                ДИАЛОГИ
                            </div>
                            <div className="space-y-1">
                                {results.conversations.map((c) => (
                                    <Card
                                        key={c.id}
                                        className="cursor-pointer hover:bg-gray-50"
                                        isPressable
                                        onPress={() =>
                                            router.push(`/chat/${c.id}`)
                                        }
                                    >
                                        <CardBody className="p-3">
                                            <div className="font-medium">
                                                {c.title || `Диалог #${c.id}`}
                                            </div>
                                        </CardBody>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}
                    {!!results.messages.length && (
                        <div className="p-2">
                            <div className="text-xs font-semibold text-gray-600 mb-2 px-2">
                                СООБЩЕНИЯ
                            </div>
                            <div className="space-y-1">
                                {results.messages.map((m) => (
                                    <Card
                                        key={m.id}
                                        className="cursor-pointer hover:bg-gray-50"
                                        isPressable
                                        onPress={() =>
                                            router.push(
                                                `/chat/${m.conversationId}`
                                            )
                                        }
                                    >
                                        <CardBody className="p-3">
                                            <div className="text-sm line-clamp-2">
                                                {m.content}
                                            </div>
                                        </CardBody>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}
                    {!results.conversations.length &&
                        !results.messages.length &&
                        !results.users.length &&
                        !loading && (
                            <div className="p-4 text-center text-gray-500">
                                Ничего не найдено
                            </div>
                        )}
                    {loading && (
                        <div className="p-4 text-center">
                            <Spinner size="sm" />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
