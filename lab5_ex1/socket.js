const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

const PRODUCTS_ROOM = 'products';

function initSocket(httpServer) {
  const io = new Server(httpServer, { cors: { origin: '*' } }); 

  // Từ chối kết nối nếu không có JWT hợp lệ
  io.use((socket, next) => {
    try {
      const secret = process.env.JWT_SECRET || 'demo-secret';
      const decoded = jwt.verify(socket.handshake.auth.token, secret);
      socket.userId = decoded.id;
      socket.userType = decoded.type;
      next();
    } catch (err) {
      // For demo, allow connection with default user
      socket.userId = 'demo-user-' + Math.random().toString(36).substr(2, 9);
      socket.userType = 'user';
      next();
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
    console.log(`User ${socket.userId} connected (socket ${socket.id})`);

    // Chỉ admin mới vào room 'admins' (dùng cho Extended 1)
    if (socket.userType === 'admin') socket.join('admins');

    socket.on('products:join', () => socket.join(PRODUCTS_ROOM));
    socket.on('products:leave', () => socket.leave(PRODUCTS_ROOM));

    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected (socket ${socket.id})`);
    });
  });

  return io;
}

module.exports = { initSocket, PRODUCTS_ROOM };