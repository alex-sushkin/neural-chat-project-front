'use client';
import { useEffect, useState, useRef } from 'react';
import { Button, Card, CardBody, Divider } from '@heroui/react';

type ContextMenuProps = {
    x: number;
    y: number;
    onClose: () => void;
    onEdit: () => void;
    onDelete: () => void;
    canEdit?: boolean;
};

export default function ContextMenu({
    x,
    y,
    onClose,
    onEdit,
    onDelete,
    canEdit = true,
}: ContextMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ x, y });

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                onClose();
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        // Adjust position if menu would go off-screen
        const adjustPosition = () => {
            if (menuRef.current) {
                const rect = menuRef.current.getBoundingClientRect();
                const viewportWidth = window.innerWidth;
                const viewportHeight = window.innerHeight;

                let newX = x;
                let newY = y;

                if (x + rect.width > viewportWidth) {
                    newX = x - rect.width;
                }

                if (y + rect.height > viewportHeight) {
                    newY = y - rect.height;
                }

                setPosition({ x: newX, y: newY });
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);

        // Adjust position after render
        setTimeout(adjustPosition, 0);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [x, y, onClose]);

    const handleEdit = () => {
        onEdit();
        onClose();
    };

    const handleDelete = () => {
        onDelete();
        onClose();
    };

    return (
        <div
            ref={menuRef}
            className="fixed z-50"
            style={{ left: position.x, top: position.y }}
        >
            <Card className="shadow-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800">
                <CardBody className="p-2 min-w-[140px]">
                    {canEdit && (
                        <>
                            <Button
                                variant="light"
                                size="sm"
                                className="justify-start h-8 font-normal text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                                onPress={handleEdit}
                                startContent={<span>✏️</span>}
                            >
                                Редактировать
                            </Button>
                            <Divider className="my-1" />
                        </>
                    )}
                    <Button
                        variant="light"
                        size="sm"
                        color="danger"
                        className="justify-start h-8 font-normal text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                        onPress={handleDelete}
                        startContent={<span>🗑️</span>}
                    >
                        Удалить
                    </Button>
                </CardBody>
            </Card>
        </div>
    );
}
