'use client';
import { useState } from 'react';
import { Card, CardBody, Avatar, Chip, Button, Textarea } from '@heroui/react';

type MessageProps = {
    message: {
        id: number;
        content: string;
        isAI: boolean;
        createdAt: string;
        sender: { id: number; username: string };
    };
    currentUserId: number | null;
    isEditing: boolean;
    editingText: string;
    onStartEdit: () => void;
    onSaveEdit: () => void;
    onCancelEdit: () => void;
    onEditingTextChange: (text: string) => void;
    onContextMenu: (e: React.MouseEvent) => void;
};

export default function Message({
    message,
    currentUserId,
    isEditing,
    editingText,
    onStartEdit,
    onSaveEdit,
    onCancelEdit,
    onEditingTextChange,
    onContextMenu,
}: MessageProps) {
    // More robust user ID comparison with type coercion
    const senderId = message.sender?.id;
    const isMe =
        currentUserId !== null &&
        senderId !== undefined &&
        (senderId === currentUserId ||
            String(senderId) === String(currentUserId));
    const isAI = message.isAI;

    return (
        <div
            className={`flex ${
                isMe && !isAI ? 'justify-end' : 'justify-start'
            }`}
        >
            <div
                className={`max-w-[70%] ${isAI ? 'max-w-[85%]' : ''}`}
                onContextMenu={isMe && !isAI ? onContextMenu : undefined}
            >
                <Card
                    className={`${
                        isAI
                            ? 'bg-purple-100 border-purple-300 dark:bg-purple-900 dark:border-purple-700'
                            : isMe
                            ? 'bg-blue-100 border-blue-300 dark:bg-blue-900 dark:border-blue-700'
                            : 'bg-gray-100 border-gray-300 dark:bg-gray-800 dark:border-gray-600'
                    } cursor-pointer transition-colors`}
                >
                    <CardBody className="p-3">
                        <div className="flex items-start gap-2">
                            {!isMe && (
                                <Avatar
                                    name={
                                        isAI
                                            ? 'AI'
                                            : message.sender?.username || 'User'
                                    }
                                    size="sm"
                                    className={
                                        isAI
                                            ? 'bg-purple-200 text-purple-800 dark:bg-purple-700 dark:text-purple-200'
                                            : 'bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200'
                                    }
                                />
                            )}

                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    {isAI && (
                                        <Chip
                                            size="sm"
                                            color="secondary"
                                            variant="flat"
                                            className="bg-purple-200 text-purple-800 dark:bg-purple-700 dark:text-purple-200"
                                        >
                                            AI
                                        </Chip>
                                    )}
                                    <span className="text-xs text-gray-600 dark:text-gray-300">
                                        {isAI
                                            ? 'AI Assistant'
                                            : isMe
                                            ? 'Вы'
                                            : message.sender?.username}
                                    </span>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                        {new Date(
                                            message.createdAt
                                        ).toLocaleTimeString()}
                                    </span>
                                </div>

                                {isEditing ? (
                                    <div className="space-y-2">
                                        <Textarea
                                            value={editingText}
                                            onValueChange={onEditingTextChange}
                                            minRows={1}
                                            maxRows={4}
                                            className="w-full"
                                            classNames={{
                                                inputWrapper:
                                                    'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600',
                                                input: 'text-gray-900 dark:text-gray-100',
                                            }}
                                        />
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                color="primary"
                                                onPress={onSaveEdit}
                                            >
                                                Сохранить
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="flat"
                                                onPress={onCancelEdit}
                                            >
                                                Отмена
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="whitespace-pre-wrap text-gray-900 dark:text-gray-100">
                                        {message.content}
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardBody>
                </Card>
            </div>
        </div>
    );
}
