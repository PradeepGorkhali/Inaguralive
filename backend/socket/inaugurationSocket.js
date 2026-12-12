import { Server } from 'socket.io';

let ioInstance = null;
const roomPresence = new Map(); // eventCode -> { screens: Set, guests: Set }

function getOrCreateRoomState(eventCode) {
  if (!roomPresence.has(eventCode)) {
    roomPresence.set(eventCode, { screens: new Set(), guests: new Set() });
  }
  return roomPresence.get(eventCode);
}

function broadcastPresence(eventCode) {
  if (!ioInstance) return;
  const state = getOrCreateRoomState(eventCode);
  ioInstance.to(`event_${eventCode}`).emit('room_presence', {
    eventCode,
    screensConnected: state.screens.size,
    guestsConnected: state.guests.size,
  });
}

export function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: true,
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  ioInstance.on('connection', (socket) => {
    socket.on('join_presentation', ({ eventCode }) => {
      if (!eventCode || typeof eventCode !== 'string') return;
      const room = `event_${eventCode}`;
      socket.join(room);
      socket.data.eventCode = eventCode;
      socket.data.clientType = 'screen';
      const state = getOrCreateRoomState(eventCode);
      state.screens.add(socket.id);
      broadcastPresence(eventCode);
    });

    socket.on('join_guest', ({ eventCode }) => {
      if (!eventCode || typeof eventCode !== 'string') return;
      const room = `event_${eventCode}`;
      socket.join(room);
      socket.data.eventCode = eventCode;
      socket.data.clientType = 'guest';
      const state = getOrCreateRoomState(eventCode);
      state.guests.add(socket.id);
      broadcastPresence(eventCode);
    });

    socket.on('join_admin', ({ organizationId, role }) => {
      if (role === 'super_admin') {
        socket.join('admin_global');
      }
      if (organizationId) {
        socket.join(`org_${organizationId}`);
      }
    });

    socket.on('disconnect', () => {
      const { eventCode, clientType } = socket.data || {};
      if (eventCode && roomPresence.has(eventCode)) {
        const state = roomPresence.get(eventCode);
        if (clientType === 'screen') state.screens.delete(socket.id);
        if (clientType === 'guest') state.guests.delete(socket.id);
        broadcastPresence(eventCode);
      }
    });
  });

  return ioInstance;
}

export function emitToEventRoom(eventCode, eventName, payload) {
  if (!ioInstance || !eventCode) return;
  ioInstance.to(`event_${eventCode}`).emit(eventName, payload);
}

export function emitEventUpdated(event) {
  if (!ioInstance || !event) return;
  ioInstance.to(`event_${event.eventCode}`).emit('event_updated', event);
  ioInstance.to('admin_global').emit('event_updated', event);
  if (event.organizationId) {
    ioInstance.to(`org_${event.organizationId}`).emit('event_updated', event);
  }
}

export function getRoomPresenceSummary(eventCode) {
  const state = roomPresence.get(eventCode);
  return {
    screensConnected: state ? state.screens.size : 0,
    guestsConnected: state ? state.guests.size : 0,
  };
}
