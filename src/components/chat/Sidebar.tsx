'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Card, CardBody, Avatar, Divider, Button } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '../../lib/api';
import SearchBar from '../ui/SearchBar';
import AIModal from '../ui/AIModal';

type Conversation = {
    id: number;
    title?: string | null;
    messages: { content: string }[];
    users: Array<{ user: { id: number; username: string; email: string } }>;
};

export default function Sidebar({ className = '' }: { className?: string }) {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [err, setErr] = useState('');
    const router = useRouter();

    const refreshConversations = async () => {
        try {
            const convs = await apiRequest<Conversation[]>('/conversations');
            setConversations(convs);
            setErr('');
        } catch (e: any) {
            setErr(e.message);
        }
    };

    useEffect(() => {
        refreshConversations();
    }, []);

    const deleteConversation = async (
        conversationId: number,
        e: React.MouseEvent
    ) => {
        e.preventDefault();
        e.stopPropagation();

        if (confirm('Вы уверены, что хотите удалить этот диалог?')) {
            try {
                await apiRequest(`/conversations/${conversationId}`, {
                    method: 'DELETE',
                });
                // Refresh conversations list
                refreshConversations();
            } catch (error) {
                console.error('Error deleting conversation:', error);
                alert('Ошибка при удалении диалога');
            }
        }
    };

    return (
        <div
            className={`w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col ${className}`}
        >
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                        Чаты
                    </h2>
                    <Button
                        color="danger"
                        variant="light"
                        size="sm"
                        onPress={() => {
                            localStorage.removeItem('token');
                            router.push('/auth/login');
                        }}
                        className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                        Выйти
                    </Button>
                </div>
                <div className="space-y-2">
                    <SearchBar />
                    <AIModal />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
                {err && (
                    <div className="p-2">
                        <div className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 p-2 rounded">
                            {err}
                        </div>
                    </div>
                )}

                {conversations.length === 0 && !err ? (
                    <div className="text-center text-gray-500 dark:text-gray-400 py-8 px-4">
                        Начните поиск пользователей
                        <br />
                        чтобы создать диалог
                    </div>
                ) : (
                    <div className="space-y-2">
                        {conversations.map((c) => {
                            const otherUser = c.users?.find(
                                (u) => u.user
                            )?.user;
                            const lastMessage = c.messages?.[0];

                            return (
                                <div
                                    key={c.id}
                                    className="group relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                >
                                    <Link
                                        href={`/chat/${c.id}`}
                                        className="flex items-center gap-3 p-4 w-full"
                                    >
                                        <Avatar
                                            name={
                                                otherUser?.username ||
                                                c.title ||
                                                'Диалог'
                                            }
                                            size="lg"
                                            className="bg-blue-500 text-white flex-shrink-0"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-base text-gray-900 dark:text-gray-100 mb-1">
                                                {otherUser?.username ||
                                                    c.title ||
                                                    'Диалог'}
                                            </div>
                                            {lastMessage && (
                                                <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                                                    {lastMessage.content}
                                                </div>
                                            )}
                                        </div>
                                    </Link>

                                    {/* Delete Button */}
                                    <Button
                                        isIconOnly
                                        size="sm"
                                        variant="light"
                                        color="danger"
                                        className="absolute right-2 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                                        onPress={(e) =>
                                            deleteConversation(c.id, e as any)
                                        }
                                    >
                                        ×
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
