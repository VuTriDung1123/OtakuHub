// Real-time Socket.IO client service (full room & typing logic implemented in Stage 6)
let disconnectCallback: (() => void) | null = null;

export const socketService = {
  registerDisconnectHandler(handler: () => void) {
    disconnectCallback = handler;
  },
  disconnect() {
    disconnectCallback?.();
  },
};
