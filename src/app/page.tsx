export default function Home() {
    return (
        <main className="p-8">
            <div className="max-w-xl mx-auto">
                <h1 className="text-2xl font-bold mb-4">Neural Chat</h1>
                <p className="text-gray-600">Перейдите к чату или войдите:</p>
                <div className="mt-4 flex gap-3">
                    <a className="border px-3 py-2 rounded" href="/chat">
                        Открыть чат
                    </a>
                    <a className="border px-3 py-2 rounded" href="/auth/login">
                        Войти
                    </a>
                    <a
                        className="border px-3 py-2 rounded"
                        href="/auth/register"
                    >
                        Регистрация
                    </a>
                </div>
            </div>
        </main>
    );
}
