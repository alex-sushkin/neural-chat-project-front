export const API_BASE =
    process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000/api';

export function getAuthToken() {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
}

export function getCurrentUserId(): number | null {
    try {
        const token = getAuthToken();
        if (!token) {
            return null;
        }

        const parts = token.split('.');
        if (parts.length !== 3) {
            console.error('Invalid JWT token format');
            return null;
        }

        const [, payload] = parts;
        const decoded =
            typeof atob !== 'undefined'
                ? atob(payload)
                : Buffer.from(payload, 'base64').toString();

        const json = JSON.parse(decoded);

        const userId = json.userId ?? json.id ?? null;

        return typeof userId === 'number'
            ? userId
            : typeof userId === 'string'
            ? parseInt(userId, 10)
            : null;
    } catch (error) {
        console.error('Error decoding JWT:', error);
        return null;
    }
}

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const token = getAuthToken();
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((options.headers as Record<string, string>) || {}),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    if (!res.ok) throw new Error((await res.json()).error || 'Request error');
    return res.json();
}
