'use client';
import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    Button,
    Textarea,
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Checkbox,
    useDisclosure,
} from '@heroui/react';
import { apiRequest, getCurrentUserId } from '../../../lib/api';
import { getSocket } from '../../../lib/socket';
import ContextMenu from '../../../components/ui/ContextMenu';
import Message from '../../../components/chat/Message';
import AIModal from '../../../components/ui/AIModal';

type Message = {
    id: number;
    content: string;
    isAI: boolean;
    createdAt: string;
    sender: { id: number; username: string };
};

export default function ChatPage() {
    const params = useParams();
    const router = useRouter();
    const id = Number(params?.id);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [aiPrompt, setAiPrompt] = useState('');
    const [useHistory, setUseHistory] = useState(true);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingText, setEditingText] = useState('');
    const [contextMenu, setContextMenu] = useState<{
        x: number;
        y: number;
        messageId: number;
    } | null>(null);
    const [sending, setSending] = useState(false);
    const [askingAI, setAskingAI] = useState(false);
    const {
        isOpen: aiOpen,
        onOpen: openAI,
        onClose: closeAI,
    } = useDisclosure();
    const me = getCurrentUserId();
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const loadMessages = async () => {
            try {
                const msgs = await apiRequest<Message[]>(
                    `/conversations/${id}/messages`
                );
                setMessages(msgs);
            } catch (error) {
                console.error('Error loading messages:', error);
            }
        };

        loadMessages();

        const s = getSocket();
        s.emit('join:conversation', id);

        const handleNewMessage = (m: Message & { conversationId?: number }) => {
            if (m && m.conversationId === id) {
                setMessages((prev) => {
                    // Prevent duplicates by checking if message already exists
                    if (prev.some((existing) => existing.id === m.id)) {
                        return prev;
                    }
                    return [...prev, m];
                });
            }
        };

        const handleUpdatedMessage = (m: Message & { id: number }) => {
            setMessages((prev) =>
                prev.map((x) => (x.id === m.id ? { ...x, ...m } : x))
            );
        };

        const handleDeletedMessage = (payload: { id: number }) => {
            setMessages((prev) => prev.filter((x) => x.id !== payload.id));
        };

        s.on('message:new', handleNewMessage);
        s.on('message:updated', handleUpdatedMessage);
        s.on('message:deleted', handleDeletedMessage);

        return () => {
            s.emit('leave:conversation', id);
            s.off('message:new', handleNewMessage);
            s.off('message:updated', handleUpdatedMessage);
            s.off('message:deleted', handleDeletedMessage);
        };
    }, [id]);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const send = async () => {
        if (!input.trim() || sending) return;

        const tempContent = input;
        setInput(''); // Clear input immediately for better UX
        setSending(true);

        try {
            const m = await apiRequest<Message>(
                `/conversations/${id}/messages`,
                {
                    method: 'POST',
                    body: JSON.stringify({ content: tempContent }),
                }
            );
            // Message will be added via WebSocket, so we don't add it here
        } catch (error) {
            console.error('Error sending message:', error);
            setInput(tempContent); // Restore input on error
        } finally {
            setSending(false);
        }
    };

    const askAI = async () => {
        if (!aiPrompt.trim() || askingAI) return;
        setAskingAI(true);
        try {
            const res = await apiRequest<{
                answer: string;
                aiMessage: Message;
            }>(`/conversations/${id}/ai`, {
                method: 'POST',
                body: JSON.stringify({ prompt: aiPrompt, useHistory }),
            });
            closeAI();
            setAiPrompt('');
            // AI message will be added via WebSocket
        } catch (error) {
            console.error('Error asking AI:', error);
        } finally {
            setAskingAI(false);
        }
    };

    const handleContextMenu = (e: React.MouseEvent, messageId: number) => {
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY, messageId });
    };

    const closeContextMenu = () => setContextMenu(null);

    const startEdit = (messageId: number) => {
        const message = messages.find((m) => m.id === messageId);
        if (message) {
            setEditingId(message.id);
            setEditingText(message.content);
        }
    };

    const saveEdit = async () => {
        if (!editingId) return;
        try {
            const updated = await apiRequest<Message>(
                `/conversations/${id}/messages/${editingId}`,
                {
                    method: 'PUT',
                    body: JSON.stringify({ content: editingText }),
                }
            );
            setMessages((prev) =>
                prev.map((x) => (x.id === updated.id ? updated : x))
            );
            setEditingId(null);
            setEditingText('');
        } catch (error) {
            console.error('Error updating message:', error);
        }
    };

    const removeMsg = async (messageId: number) => {
        try {
            await apiRequest(`/conversations/${id}/messages/${messageId}`, {
                method: 'DELETE',
            });
            setMessages((prev) => prev.filter((x) => x.id !== messageId));
        } catch (error) {
            console.error('Error deleting message:', error);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send();
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
            <main className="flex-1 flex flex-col">
                <header className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Button
                                isIconOnly
                                variant="light"
                                size="sm"
                                onPress={() => router.push('/chat')}
                                className="md:hidden text-gray-600 dark:text-gray-300"
                            >
                                ←
                            </Button>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                                    #{id}
                                </div>
                                <div className="font-semibold text-gray-900 dark:text-gray-100">
                                    Чат #{id}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <AIModal
                                conversationId={id}
                                messages={messages}
                            />
                            <Button
                                color="danger"
                                variant="flat"
                                size="sm"
                                onPress={() => {
                                    localStorage.removeItem('token');
                                    router.push('/auth/login');
                                }}
                                className="text-red-600 dark:text-red-400"
                            >
                                Выйти
                            </Button>
                        </div>
                    </div>
                </header>

                <section className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-900">
                    {messages.length === 0 ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center text-gray-500 dark:text-gray-400">
                                <div className="text-lg mb-2">
                                    Начните разговор
                                </div>
                                <div className="text-sm">
                                    Отправьте первое сообщение
                                </div>
                            </div>
                        </div>
                    ) : (
                        messages.map((message) => (
                            <Message
                                key={`message-${message.id}`}
                                message={message}
                                currentUserId={me}
                                isEditing={editingId === message.id}
                                editingText={editingText}
                                onStartEdit={() => startEdit(message.id)}
                                onSaveEdit={saveEdit}
                                onCancelEdit={() => {
                                    setEditingId(null);
                                    setEditingText('');
                                }}
                                onEditingTextChange={setEditingText}
                                onContextMenu={(e) =>
                                    handleContextMenu(e, message.id)
                                }
                            />
                        ))
                    )}
                    <div ref={endRef} />
                </section>

                <footer className="border-t border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
                    <div className="flex gap-3 items-end">
                        <Textarea
                            placeholder="Напишите сообщение..."
                            value={input}
                            onValueChange={setInput}
                            onKeyDown={handleKeyPress}
                            minRows={1}
                            maxRows={4}
                            className="flex-1"
                            classNames={{
                                inputWrapper:
                                    'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600',
                                input: 'text-gray-900 dark:text-gray-100',
                            }}
                        />
                        <Button
                            color="primary"
                            onPress={send}
                            isLoading={sending}
                            disabled={!input.trim()}
                            className="px-6 bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            Отправить
                        </Button>
                    </div>
                </footer>
            </main>

            {/* Context Menu */}
            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    onClose={closeContextMenu}
                    onEdit={() => startEdit(contextMenu.messageId)}
                    onDelete={() => removeMsg(contextMenu.messageId)}
                    canEdit={true}
                />
            )}
        </div>
    );
}
