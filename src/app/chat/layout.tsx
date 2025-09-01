import type { ReactNode } from 'react';
import Sidebar from '../../components/chat/Sidebar';

export default function ChatLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
            <Sidebar className="hidden md:flex" />
            <div className="flex-1">{children}</div>
        </div>
    );
}
