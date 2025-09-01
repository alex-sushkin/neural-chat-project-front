import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const base = process.env.NEXT_PUBLIC_WS_BASE || 'http://localhost:4000';
    socket = io(base, { transports: ['websocket'] });
  }
  return socket;
}


