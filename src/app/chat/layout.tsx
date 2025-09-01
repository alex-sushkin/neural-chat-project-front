import type { ReactNode } from 'react';
import SearchBar from '../../components/ui/SearchBar';
import Sidebar from '../../components/chat/Sidebar';

export default function ChatLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen">
      <aside className="w-80 border-r p-3 space-y-3">
        <div className="font-semibold">Neural Chat</div>
        <SearchBar />
        <Sidebar />
      </aside>
      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  );
}


