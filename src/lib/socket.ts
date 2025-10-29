// src/lib/socket.ts
import { io } from "socket.io-client";

// Asegúrate de usar tu IP o dominio real si estás en producción
export const socket = io("http://localhost:3000", {
  transports: ["websocket"],
  withCredentials: true,
});
