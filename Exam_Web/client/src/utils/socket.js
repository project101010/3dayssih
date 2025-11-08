import { io } from "socket.io-client";

// Connect once and reuse
const socket = io("http://localhost:5000", {
  transports: ["websocket"], // faster & stable
  reconnection: true,
  reconnectionAttempts: 5,
});

export default socket;
