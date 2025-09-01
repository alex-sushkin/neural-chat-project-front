'use client';
import { useState } from 'react';
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    Textarea,
    Card,
    CardBody,
    Chip,
    useDisclosure,
} from '@heroui/react';
import { apiRequest } from '../../lib/api';

type AIModalProps = {
    conversationId?: number;
    trigger?: React.ReactNode;
    messages?: Array<{
        id: number;
        content: string;
        isAI: boolean;
        createdAt: string;
        sender: { id: number; username: string };
    }>;
};

export default function AIModal({
    conversationId,
    trigger,
    messages = [],
}: AIModalProps) {
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [prompt, setPrompt] = useState('');
    const [response, setResponse] = useState('');
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const askAI = async () => {
        if (!prompt.trim() || loading) return;

        setLoading(true);
        setResponse('');

        try {
            let apiResponse;

            if (conversationId) {
                // Если есть ID диалога, используем контекст чата
                apiResponse = await apiRequest<{ answer: string }>(
                    `/conversations/${conversationId}/ai`,
                    {
                        method: 'POST',
                        body: JSON.stringify({
                            prompt,
                            useHistory: true,
                        }),
                    }
                );
            } else {
                // Иначе делаем простой запрос к AI
                // Этот endpoint нужно будет добавить в backend
                apiResponse = await apiRequest<{ answer: string }>('/ai/ask', {
                    method: 'POST',
                    body: JSON.stringify({ prompt }),
                });
            }

            setResponse(apiResponse.answer || 'Нет ответа от ИИ');
        } catch (error) {
            console.error('Error asking AI:', error);
            setResponse('Произошла ошибка при обращении к ИИ');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = async () => {
        if (!response) return;

        try {
            await navigator.clipboard.writeText(response);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            console.error('Failed to copy:', error);
        }
    };

    const insertIntoChat = () => {
        if (!response) return;
        // Эта функция будет реализована для вставки в поле ввода
        // Пока что просто копируем
        copyToClipboard();
        onClose();
    };

    const handleClose = () => {
        onClose();
        setPrompt('');
        setResponse('');
        setCopied(false);
    };

    return (
        <>
            {trigger ? (
                <div 
                    onClick={() => {
                        console.log('AI Modal trigger clicked');
                        onOpen();
                    }} 
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            console.log('AI Modal trigger key pressed');
                            onOpen();
                        }
                    }}
                    className="cursor-pointer" 
                    role="button" 
                    tabIndex={0}
                >
                    {trigger}
                </div>
            ) : (
                <Button
                    color="primary"
                    variant="flat"
                    size="sm"
                    onPress={() => {
                        console.log('AI Modal button pressed');
                        onOpen();
                    }}
                    startContent={<span>🤖</span>}
                    className="bg-blue-50 dark:bg-blue-900 text-blue-600 dark:text-blue-300 border-blue-200 dark:border-blue-700"
                >
                    Спросить ИИ
                </Button>
            )}

            <Modal
                isOpen={isOpen}
                onClose={handleClose}
                size="2xl"
                scrollBehavior="inside"
                onOpenChange={(open) => console.log('Modal open state changed:', open)}
            >
                <ModalContent>
                    <ModalHeader>
                        <div className="flex items-center gap-2">
                            🤖 Спросить ИИ
                            {conversationId && (
                                <Chip
                                    size="sm"
                                    color="secondary"
                                    variant="flat"
                                >
                                    С контекстом чата
                                </Chip>
                            )}
                        </div>
                    </ModalHeader>

                    <ModalBody className="space-y-4">
                        <Textarea
                            placeholder="Задайте вопрос ИИ..."
                            value={prompt}
                            onValueChange={setPrompt}
                            minRows={3}
                            maxRows={6}
                            disabled={loading}
                            classNames={{
                                inputWrapper:
                                    'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600',
                                input: 'text-gray-900 dark:text-gray-100',
                            }}
                        />

                        {conversationId && messages && messages.length > 0 && (
                            <Card className="bg-gray-50 dark:bg-gray-800">
                                <CardBody>
                                    <div className="flex justify-between items-center mb-2">
                                        <Chip
                                            size="sm"
                                            color="secondary"
                                            variant="flat"
                                        >
                                            Контекст диалога (JSON)
                                        </Chip>
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                            {messages.length} сообщений
                                        </span>
                                    </div>
                                    <div className="max-h-40 overflow-y-auto bg-white dark:bg-gray-900 rounded p-2 border">
                                        <pre className="text-xs text-gray-800 dark:text-gray-200 whitespace-pre-wrap font-mono">
                                            {JSON.stringify(
                                                {
                                                    conversationId,
                                                    totalMessages: messages.length,
                                                    recentMessages: messages.slice(-10).map(m => ({
                                                        id: m.id,
                                                        content: m.content,
                                                        isAI: m.isAI,
                                                        sender: m.sender?.username || 'Unknown',
                                                        createdAt: m.createdAt
                                                    }))
                                                },
                                                null,
                                                2
                                            )}
                                        </pre>
                                    </div>
                                </CardBody>
                            </Card>
                        )}

                        {response && (
                            <Card>
                                <CardBody>
                                    <div className="flex justify-between items-start mb-3">
                                        <Chip
                                            color="success"
                                            size="sm"
                                            variant="flat"
                                        >
                                            Ответ ИИ
                                        </Chip>
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                variant="flat"
                                                onPress={copyToClipboard}
                                                isDisabled={!response}
                                                color={
                                                    copied
                                                        ? 'success'
                                                        : 'default'
                                                }
                                            >
                                                {copied
                                                    ? '✓ Скопировано'
                                                    : '📋 Копировать'}
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="whitespace-pre-wrap text-sm">
                                        {response}
                                    </div>
                                </CardBody>
                            </Card>
                        )}

                        {loading && (
                            <Card>
                                <CardBody className="text-center py-8">
                                    <div className="flex items-center justify-center gap-2">
                                        <span className="animate-spin">🤖</span>
                                        <span>ИИ думает...</span>
                                    </div>
                                </CardBody>
                            </Card>
                        )}
                    </ModalBody>

                    <ModalFooter>
                        <Button variant="flat" onPress={handleClose}>
                            Закрыть
                        </Button>
                        <Button
                            color="primary"
                            onPress={askAI}
                            isLoading={loading}
                            disabled={!prompt.trim() || loading}
                        >
                            Спросить
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </>
    );
}
