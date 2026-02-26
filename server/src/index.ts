import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import {
  ServerToClientEvents,
  ClientToServerEvents,
  User,
  TeamColor,
} from '../../shared/types';
import {
  getOrCreateRoom, getRoom, addUserToRoom, removeUserFromRoom, addMessage,
  createTopicPK, joinTeam, sendGiftToTeam, endTopicPK,
  createQuizPK, assignTeams, startQuiz, submitQuizAnswer, switchTeam, endQuizPK,
  getNextQuestion, advanceQuestion,
} from './gameLogic';
import { GIFTS, HOT_TOPICS } from './data';

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

// ---- REST Endpoints ----
app.get('/api/gifts', (_req, res) => {
  res.json(GIFTS);
});

app.get('/api/hot-topics', (_req, res) => {
  res.json(HOT_TOPICS);
});

app.get('/api/room/:roomId', (req, res) => {
  const room = getRoom(req.params.roomId);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  res.json(room);
});

// ---- Socket.IO ----
const userSockets = new Map<string, string>(); // socketId -> userId
const socketRooms = new Map<string, string>(); // socketId -> roomId

io.on('connection', (socket) => {
  console.log(`[Connect] ${socket.id}`);

  // ---- Room Events ----
  socket.on('room:join', ({ roomId, user }) => {
    const roomUser = addUserToRoom(roomId, user);
    userSockets.set(socket.id, user.id);
    socketRooms.set(socket.id, roomId);

    socket.join(roomId);
    const room = getOrCreateRoom(roomId);

    // Send full room state to joining user
    socket.emit('room:state', room);
    // Broadcast to others
    socket.to(roomId).emit('room:user-joined', roomUser);

    // System message
    const msg = addMessage(roomId, {
      userId: 'system',
      nickname: 'System',
      avatar: '🔔',
      text: `${user.nickname} 进入了房间`,
      isSystem: true,
    });
    io.to(roomId).emit('room:message', msg);
  });

  socket.on('room:leave', ({ roomId }) => {
    const userId = userSockets.get(socket.id);
    if (!userId) return;

    removeUserFromRoom(roomId, userId);
    socket.leave(roomId);
    io.to(roomId).emit('room:user-left', userId);
    userSockets.delete(socket.id);
    socketRooms.delete(socket.id);
  });

  socket.on('room:message', ({ roomId, text }) => {
    const userId = userSockets.get(socket.id);
    if (!userId) return;
    const room = getRoom(roomId);
    if (!room) return;
    const user = room.users.find(u => u.id === userId);
    if (!user) return;

    const msg = addMessage(roomId, {
      userId,
      nickname: user.nickname,
      avatar: user.avatar,
      text,
      team: user.team,
      isSystem: false,
    });
    io.to(roomId).emit('room:message', msg);
  });

  socket.on('room:mic-toggle', ({ roomId, slot }) => {
    const userId = userSockets.get(socket.id);
    if (!userId) return;
    const room = getRoom(roomId);
    if (!room) return;
    const user = room.users.find(u => u.id === userId);
    if (!user) return;

    // Check if slot is occupied
    const occupant = room.users.find(u => u.micSlot === slot && u.id !== userId);
    if (occupant) return;

    if (user.isOnMic && user.micSlot === slot) {
      user.isOnMic = false;
      user.micSlot = undefined;
    } else {
      // Leave previous slot
      user.isOnMic = true;
      user.micSlot = slot;
    }
    io.to(roomId).emit('room:state', room);
  });

  // ---- Topic PK Events ----
  socket.on('pk:create', ({ roomId, topic, optionRed, optionBlue, duration }) => {
    const pk = createTopicPK(roomId, topic, optionRed, optionBlue, duration);
    io.to(roomId).emit('pk:created', pk);

    const msg = addMessage(roomId, {
      userId: 'system', nickname: 'System', avatar: '⚔️',
      text: `🔥 话题PK已开始！「${topic}」\n🔴 ${optionRed} VS 🔵 ${optionBlue}\n快选择你的阵营！`,
      isSystem: true,
    });
    io.to(roomId).emit('room:message', msg);

    // Auto-end timer
    setTimeout(() => {
      const room = getRoom(roomId);
      if (room?.topicPK?.status === 'active' && room.topicPK.id === pk.id) {
        const result = endTopicPK(roomId);
        if (result) {
          io.to(roomId).emit('pk:ended', result);
          const winnerText = result.winner === 'draw' ? '势均力敌！平局！' :
            result.winner === 'red' ? `🔴 红方获胜！(${result.scoreRed} vs ${result.scoreBlue})` :
            `🔵 蓝方获胜！(${result.scoreBlue} vs ${result.scoreRed})`;
          const endMsg = addMessage(roomId, {
            userId: 'system', nickname: 'System', avatar: '🏆',
            text: `🏁 PK结束！${winnerText}`,
            isSystem: true,
          });
          io.to(roomId).emit('room:message', endMsg);
        }
      }
    }, duration * 1000);
  });

  socket.on('pk:join-team', ({ roomId, team }) => {
    const userId = userSockets.get(socket.id);
    if (!userId) return;

    const success = joinTeam(roomId, userId, team);
    if (!success) {
      socket.emit('error', '加入失败，请重试');
      return;
    }

    const room = getRoom(roomId);
    if (!room || !room.topicPK) return;

    io.to(roomId).emit('pk:updated', room.topicPK);

    const user = room.users.find(u => u.id === userId);
    const teamName = team === 'red' ? '🔴 红方' : '🔵 蓝方';

    // Auto-comment
    const msg = addMessage(roomId, {
      userId, nickname: user?.nickname || 'User', avatar: user?.avatar || '😀',
      text: `#${teamName}加油！`,
      team,
      isSystem: false,
    });
    io.to(roomId).emit('room:message', msg);

    // System broadcast
    const sysMsg = addMessage(roomId, {
      userId: 'system', nickname: 'System', avatar: '📢',
      text: `${user?.nickname} 加入了${teamName}！${team === 'red' ?
        `红队${room.topicPK.redMembers.length}人` : `蓝队${room.topicPK.blueMembers.length}人`}`,
      isSystem: true,
    });
    io.to(roomId).emit('room:message', sysMsg);
  });

  socket.on('pk:send-gift', ({ roomId, giftId, team, quantity }) => {
    const userId = userSockets.get(socket.id);
    if (!userId) return;

    const { success, pointsAdded, gift } = sendGiftToTeam(roomId, userId, giftId, team, quantity);
    if (!success) {
      socket.emit('error', '送礼失败');
      return;
    }

    const room = getRoom(roomId);
    if (!room || !room.topicPK || !gift) return;

    io.to(roomId).emit('pk:updated', room.topicPK);
    io.to(roomId).emit('pk:gift-effect', { userId, gift, team });

    const user = room.users.find(u => u.id === userId);
    const teamName = team === 'red' ? '红方' : '蓝方';
    const msg = addMessage(roomId, {
      userId: 'system', nickname: 'System', avatar: gift.icon,
      text: `${user?.nickname} 送出 ${gift.icon}${gift.name}×${quantity}，为${teamName}+${pointsAdded}分！`,
      isSystem: true,
    });
    io.to(roomId).emit('room:message', msg);
  });

  // ---- Quiz PK Events ----
  socket.on('quiz:create', ({ roomId, questionCount, allowMidJoin }) => {
    const quiz = createQuizPK(roomId, questionCount, allowMidJoin);
    io.to(roomId).emit('quiz:created', quiz);

    const msg = addMessage(roomId, {
      userId: 'system', nickname: 'System', avatar: '📝',
      text: `🧠 组队答题PK即将开始！共${quiz.questionCount}题，10秒后自动分队...`,
      isSystem: true,
    });
    io.to(roomId).emit('room:message', msg);

    // Auto assign teams after 10 seconds
    setTimeout(() => {
      const assignments = assignTeams(roomId);
      assignments.forEach((team, userId) => {
        io.to(roomId).emit('quiz:team-assigned', { userId, team });
      });

      // Broadcast team assignments
      const room = getRoom(roomId);
      if (!room) return;
      room.users.forEach(user => {
        if (user.team) {
          const teamMsg = addMessage(roomId, {
            userId: 'system', nickname: 'System', avatar: user.team === 'red' ? '🔴' : '🔵',
            text: `${user.nickname} 加入了${user.team === 'red' ? '红队' : '蓝队'}！`,
            isSystem: true,
          });
          io.to(roomId).emit('room:message', teamMsg);
        }
      });

      // Start quiz after 5 more seconds
      setTimeout(() => {
        startQuiz(roomId);
        const room = getRoom(roomId);
        if (!room?.quizPK) return;
        io.to(roomId).emit('quiz:started', room.quizPK);
        sendNextQuestion(roomId);
      }, 5000);
    }, 10000);
  });

  socket.on('quiz:answer', ({ roomId, questionIndex, answerIndex, timeSpent }) => {
    const userId = userSockets.get(socket.id);
    if (!userId) return;

    const { isCorrect, teamScoreUpdated } = submitQuizAnswer(
      roomId, userId, questionIndex, answerIndex, timeSpent
    );

    const room = getRoom(roomId);
    if (!room) return;
    const user = room.users.find(u => u.id === userId);

    io.to(roomId).emit('quiz:answer-result', {
      userId,
      nickname: user?.nickname || 'User',
      team: user?.team || 'red',
      isCorrect,
      questionIndex,
    });

    if (teamScoreUpdated && room.quizPK) {
      io.to(roomId).emit('quiz:score-update', {
        scoreRed: room.quizPK.redTeam.score,
        scoreBlue: room.quizPK.blueTeam.score,
      });
    }
  });

  socket.on('quiz:switch-team', ({ roomId }) => {
    const userId = userSockets.get(socket.id);
    if (!userId) return;

    const newTeam = switchTeam(roomId, userId);
    if (newTeam) {
      io.to(roomId).emit('quiz:team-assigned', { userId, team: newTeam });
      const room = getRoom(roomId);
      const user = room?.users.find(u => u.id === userId);
      const msg = addMessage(roomId, {
        userId: 'system', nickname: 'System', avatar: '🔄',
        text: `${user?.nickname} 换到了${newTeam === 'red' ? '红队' : '蓝队'}！`,
        isSystem: true,
      });
      io.to(roomId).emit('room:message', msg);
    }
  });

  // ---- Disconnect ----
  socket.on('disconnect', () => {
    const userId = userSockets.get(socket.id);
    const roomId = socketRooms.get(socket.id);
    if (userId && roomId) {
      removeUserFromRoom(roomId, userId);
      io.to(roomId).emit('room:user-left', userId);
    }
    userSockets.delete(socket.id);
    socketRooms.delete(socket.id);
    console.log(`[Disconnect] ${socket.id}`);
  });
});

// ---- Quiz Question Flow ----
function sendNextQuestion(roomId: string) {
  const data = getNextQuestion(roomId);
  if (!data) {
    // Quiz ended
    const result = endQuizPK(roomId);
    if (result) {
      io.to(roomId).emit('quiz:ended', result);
      const winnerText = result.winner === 'draw' ? '平局！' :
        result.winner === 'red' ? `🔴 红队获胜！(${result.scoreRed} vs ${result.scoreBlue})` :
        `🔵 蓝队获胜！(${result.scoreBlue} vs ${result.scoreRed})`;
      const msg = addMessage(roomId, {
        userId: 'system', nickname: 'System', avatar: '🏆',
        text: `🏁 答题PK结束！${winnerText}\n🌟 MVP: ${result.mvp.nickname} (答对${result.mvp.correctCount}题)`,
        isSystem: true,
      });
      io.to(roomId).emit('room:message', msg);
    }
    return;
  }

  const { index, question } = data;
  // Send question without correct answer
  const { correctIndex, ...safeQuestion } = question;
  io.to(roomId).emit('quiz:question', {
    index,
    question: safeQuestion,
    timeLimit: question.timeLimit,
  });

  // Advance to next question after time limit
  setTimeout(() => {
    const room = getRoom(roomId);
    if (!room?.quizPK || room.quizPK.status !== 'active') return;

    // Send correct answer info (clients can show result)
    const hasMore = advanceQuestion(roomId);
    if (hasMore) {
      // Brief pause between questions
      setTimeout(() => sendNextQuestion(roomId), 3000);
    } else {
      // End quiz
      setTimeout(() => sendNextQuestion(roomId), 2000);
    }
  }, question.timeLimit * 1000);
}

// ---- Start Server ----
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 HelloTalk PK Server running on port ${PORT}`);
});
