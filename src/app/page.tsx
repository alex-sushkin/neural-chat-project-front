'use client';
import { useEffect, useState } from 'react';

export default function Home() {
    const [messages, setMessages] = useState<any[]>([]);

    useEffect(() => {
        fetch('http://localhost:4000/api/messages')
            .then((res) => res.json())
            .then(setMessages);
    }, []);

    return (
        <main className="p-4">
            <h1 className="text-xl font-bold">Сообщения</h1>
            <ul>
                {messages.map((m) => (
                    <li key={m.id}>
                        {m.user.email}: {m.text}
                    </li>
                ))}
            </ul>
        </main>
    );
}
