import { io } from 'socket.io-client';

export const socket = io('https://crm-app-backend-btpi.onrender.com', {
  autoConnect: false
});
