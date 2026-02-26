import crypto from 'crypto';
import {
  Room, RoomUser, User, TeamColor, TopicPK, QuizPK,
  ChatMessage, Contribution, TopicPKResult, QuizPKResult,
  QuizAnswer, QuizPlayerStats, Gift,
} from '../../shared/types';
import { GIFTS, QUIZ_QUESTIONS } from './data';

function uuidv4(): string {
  return crypto.randomUUID();
}

// ---- In-Memory Store ----
const rooms = new Map<string, Room>();

// ============ Room Management ============

export function getOrCreateRoom(roomId: string): Room {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      id: roomId,
      name: `房间 ${roomId}`,
      hostId: '',
      users: [],
      messages: [],
    });
  }
  return rooms.get(roomId)!;
}

export function getRoom(roomId: string): Room | undefined {
  return rooms.get(roomId);
}

export function addUserToRoom(roomId: string, user: User): RoomUser {
  const room = getOrCreateRoom(roomId);
  // Check if user already in room
  const existing = room.users.find(u => u.id === user.id);
  if (existing) return existing;

  const isHost = room.users.length === 0;
  const roomUser: RoomUser = {
    ...user,
    isHost,
    isOnMic: false,
  };
  if (isHost) room.hostId = user.id;
  room.users.push(roomUser);
  return roomUser;
}

export function removeUserFromRoom(roomId: string, userId: string): void {
  const room = rooms.get(roomId);
  if (!room) return;
  room.users = room.users.filter(u => u.id !== userId);
  // Transfer host if host left
  if (room.hostId === userId && room.users.length > 0) {
    room.users[0].isHost = true;
    room.hostId = room.users[0].id;
  }
  // Remove from PK teams
  if (room.topicPK) {
    room.topicPK.redMembers = room.topicPK.redMembers.filter(id => id !== userId);
    room.topicPK.blueMembers = room.topicPK.blueMembers.filter(id => id !== userId);
  }
}

export function addMessage(roomId: string, data: Omit<ChatMessage, 'id' | 'timestamp'>): ChatMessage {
  const room = getOrCreateRoom(roomId);
  const msg: ChatMessage = {
    ...data,
    id: uuidv4(),
    timestamp: Date.now(),
  };
  room.messages.push(msg);
  // Keep last 200 messages
  if (room.messages.length > 200) {
    room.messages = room.messages.slice(-200);
  }
  return msg;
}

// ============ Scene A: Topic PK ============

export function createTopicPK(
  roomId: string,
  topic: string,
  optionRed: string,
  optionBlue: string,
  duration: number,
): TopicPK {
  const room = getOrCreateRoom(roomId);
  const now = Date.now();
  const pk: TopicPK = {
    id: uuidv4(),
    roomId,
    topic,
    optionRed,
    optionBlue,
    duration,
    startTime: now,
    endTime: now + duration * 1000,
    status: 'active',
    scoreRed: 0,
    scoreBlue: 0,
    redMembers: [],
    blueMembers: [],
    contributions: [],
  };
  room.topicPK = pk;
  return pk;
}

export function joinTeam(roomId: string, userId: string, team: TeamColor): boolean {
  const room = rooms.get(roomId);
  if (!room || !room.topicPK || room.topicPK.status !== 'active') return false;

  const pk = room.topicPK;
  // Remove from other team if present
  pk.redMembers = pk.redMembers.filter(id => id !== userId);
  pk.blueMembers = pk.blueMembers.filter(id => id !== userId);

  // Add to team
  if (team === 'red') {
    pk.redMembers.push(userId);
  } else {
    pk.blueMembers.push(userId);
  }

  // Update room user's team
  const user = room.users.find(u => u.id === userId);
  if (user) user.team = team;

  // Free-join bonus: +5 score
  if (team === 'red') pk.scoreRed += 5;
  else pk.scoreBlue += 5;

  // Add contribution
  const existingContrib = pk.contributions.find(c => c.userId === userId);
  if (existingContrib) {
    existingContrib.score += 5;
    existingContrib.team = team;
  } else if (user) {
    pk.contributions.push({
      userId,
      nickname: user.nickname,
      avatar: user.avatar,
      team,
      score: 5,
    });
  }

  return true;
}

export function sendGiftToTeam(
  roomId: string,
  userId: string,
  giftId: string,
  team: TeamColor,
  quantity: number,
): { success: boolean; pointsAdded: number; gift: Gift | null } {
  const room = rooms.get(roomId);
  if (!room || !room.topicPK || room.topicPK.status !== 'active') {
    return { success: false, pointsAdded: 0, gift: null };
  }

  const gift = GIFTS.find(g => g.id === giftId);
  if (!gift) return { success: false, pointsAdded: 0, gift: null };

  const pk = room.topicPK;
  const user = room.users.find(u => u.id === userId);

  // Calculate points: gift value × quantity
  // Mic bonus: if user is on mic, ×1.2
  let basePoints = (gift.teamBonus || gift.price) * quantity;
  if (user?.isOnMic) {
    basePoints = Math.floor(basePoints * 1.2);
  }

  if (team === 'red') pk.scoreRed += basePoints;
  else pk.scoreBlue += basePoints;

  // Update contribution
  const existingContrib = pk.contributions.find(c => c.userId === userId);
  if (existingContrib) {
    existingContrib.score += basePoints;
  } else if (user) {
    pk.contributions.push({
      userId,
      nickname: user.nickname,
      avatar: user.avatar,
      team,
      score: basePoints,
    });
  }

  return { success: true, pointsAdded: basePoints, gift };
}

export function endTopicPK(roomId: string): TopicPKResult | null {
  const room = rooms.get(roomId);
  if (!room || !room.topicPK) return null;

  const pk = room.topicPK;
  pk.status = 'ended';

  const winner: TeamColor | 'draw' =
    pk.scoreRed > pk.scoreBlue ? 'red' :
    pk.scoreBlue > pk.scoreRed ? 'blue' : 'draw';

  // Top 3 contributors sorted by score
  const topContributors = [...pk.contributions]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const result: TopicPKResult = {
    pkId: pk.id,
    winner,
    scoreRed: pk.scoreRed,
    scoreBlue: pk.scoreBlue,
    topContributors,
    topic: pk.topic,
    optionRed: pk.optionRed,
    optionBlue: pk.optionBlue,
  };

  // Clear PK from room after a delay (keep for settlement display)
  return result;
}

// ============ Scene B: Quiz PK ============

// Per-quiz answer tracking
const quizAnswers = new Map<string, QuizAnswer[]>();

export function createQuizPK(
  roomId: string,
  questionCount: number,
  allowMidJoin: boolean,
): QuizPK {
  const room = getOrCreateRoom(roomId);

  // Randomly select questions
  const shuffled = [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, Math.min(questionCount, shuffled.length));

  const quiz: QuizPK = {
    id: uuidv4(),
    roomId,
    questionCount: selected.length,
    allowMidJoin,
    status: 'waiting',
    currentQuestionIndex: 0,
    questions: selected,
    startTime: Date.now(),
    redTeam: { members: [], correctQuestions: [], score: 0 },
    blueTeam: { members: [], correctQuestions: [], score: 0 },
  };

  room.quizPK = quiz;
  quizAnswers.set(quiz.id, []);
  return quiz;
}

export function assignTeams(roomId: string): Map<string, TeamColor> {
  const room = rooms.get(roomId);
  if (!room || !room.quizPK) return new Map();

  const quiz = room.quizPK;
  const assignments = new Map<string, TeamColor>();

  // Shuffle users and split into two teams
  const shuffledUsers = [...room.users].sort(() => Math.random() - 0.5);
  shuffledUsers.forEach((user, i) => {
    const team: TeamColor = i % 2 === 0 ? 'red' : 'blue';
    user.team = team;
    assignments.set(user.id, team);
    if (team === 'red') {
      quiz.redTeam.members.push(user.id);
    } else {
      quiz.blueTeam.members.push(user.id);
    }
  });

  return assignments;
}

export function startQuiz(roomId: string): void {
  const room = rooms.get(roomId);
  if (!room || !room.quizPK) return;
  room.quizPK.status = 'active';
  room.quizPK.startTime = Date.now();
  room.quizPK.currentQuestionIndex = 0;
}

export function submitQuizAnswer(
  roomId: string,
  userId: string,
  questionIndex: number,
  answerIndex: number,
  timeSpent: number,
): { isCorrect: boolean; teamScoreUpdated: boolean } {
  const room = rooms.get(roomId);
  if (!room || !room.quizPK || room.quizPK.status !== 'active') {
    return { isCorrect: false, teamScoreUpdated: false };
  }

  const quiz = room.quizPK;
  const question = quiz.questions[questionIndex];
  if (!question) return { isCorrect: false, teamScoreUpdated: false };

  const isCorrect = answerIndex === question.correctIndex;
  const user = room.users.find(u => u.id === userId);
  const team = user?.team;

  // Store answer
  const answers = quizAnswers.get(quiz.id) || [];
  // Check if user already answered this question
  const alreadyAnswered = answers.find(
    a => a.userId === userId && a.questionIndex === questionIndex
  );
  if (alreadyAnswered) return { isCorrect, teamScoreUpdated: false };

  answers.push({ userId, questionIndex, answerIndex, timeSpent, isCorrect });
  quizAnswers.set(quiz.id, answers);

  // Update team score (de-duped: only first correct answer per team per question counts)
  let teamScoreUpdated = false;
  if (isCorrect && team) {
    const teamObj = team === 'red' ? quiz.redTeam : quiz.blueTeam;
    if (!teamObj.correctQuestions.includes(questionIndex)) {
      teamObj.correctQuestions.push(questionIndex);
      teamObj.score += 1;
      teamScoreUpdated = true;
    }
  }

  return { isCorrect, teamScoreUpdated };
}

export function switchTeam(roomId: string, userId: string): TeamColor | null {
  const room = rooms.get(roomId);
  if (!room || !room.quizPK) return null;

  const quiz = room.quizPK;
  const user = room.users.find(u => u.id === userId);
  if (!user || !user.team) return null;

  const oldTeam = user.team;
  const newTeam: TeamColor = oldTeam === 'red' ? 'blue' : 'red';

  // Move user
  if (oldTeam === 'red') {
    quiz.redTeam.members = quiz.redTeam.members.filter(id => id !== userId);
    quiz.blueTeam.members.push(userId);
  } else {
    quiz.blueTeam.members = quiz.blueTeam.members.filter(id => id !== userId);
    quiz.redTeam.members.push(userId);
  }
  user.team = newTeam;

  return newTeam;
}

export function getNextQuestion(roomId: string): { index: number; question: typeof QUIZ_QUESTIONS[0] } | null {
  const room = rooms.get(roomId);
  if (!room || !room.quizPK || room.quizPK.status !== 'active') return null;

  const quiz = room.quizPK;
  if (quiz.currentQuestionIndex >= quiz.questions.length) return null;

  return {
    index: quiz.currentQuestionIndex,
    question: quiz.questions[quiz.currentQuestionIndex],
  };
}

export function advanceQuestion(roomId: string): boolean {
  const room = rooms.get(roomId);
  if (!room || !room.quizPK) return false;

  room.quizPK.currentQuestionIndex += 1;
  return room.quizPK.currentQuestionIndex < room.quizPK.questions.length;
}

export function endQuizPK(roomId: string): QuizPKResult | null {
  const room = rooms.get(roomId);
  if (!room || !room.quizPK) return null;

  const quiz = room.quizPK;
  quiz.status = 'ended';

  const answers = quizAnswers.get(quiz.id) || [];

  // Build player stats
  const playerStatsMap = new Map<string, QuizPlayerStats>();
  for (const user of room.users) {
    if (!user.team) continue;
    const userAnswers = answers.filter(a => a.userId === user.id);
    const correctCount = userAnswers.filter(a => a.isCorrect).length;
    const fastestAnswer = userAnswers.length > 0
      ? Math.min(...userAnswers.filter(a => a.isCorrect).map(a => a.timeSpent), 999999)
      : 999999;

    // Calculate longest streak
    let longestStreak = 0;
    let currentStreak = 0;
    const sortedAnswers = [...userAnswers].sort((a, b) => a.questionIndex - b.questionIndex);
    for (const ans of sortedAnswers) {
      if (ans.isCorrect) {
        currentStreak++;
        longestStreak = Math.max(longestStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }

    playerStatsMap.set(user.id, {
      userId: user.id,
      nickname: user.nickname,
      avatar: user.avatar,
      team: user.team,
      correctCount,
      totalAnswered: userAnswers.length,
      fastestAnswer: fastestAnswer === 999999 ? 0 : fastestAnswer,
      longestStreak,
    });
  }

  const playerStats = Array.from(playerStatsMap.values());
  const mvp = [...playerStats].sort((a, b) =>
    b.correctCount - a.correctCount || a.fastestAnswer - b.fastestAnswer
  )[0] || {
    userId: '', nickname: 'N/A', avatar: '❓', team: 'red' as TeamColor,
    correctCount: 0, totalAnswered: 0, fastestAnswer: 0, longestStreak: 0,
  };

  const fastestPlayer = [...playerStats]
    .filter(p => p.fastestAnswer > 0)
    .sort((a, b) => a.fastestAnswer - b.fastestAnswer)[0];
  const longestStreakPlayer = [...playerStats]
    .sort((a, b) => b.longestStreak - a.longestStreak)[0];

  const winner: TeamColor | 'draw' =
    quiz.redTeam.score > quiz.blueTeam.score ? 'red' :
    quiz.blueTeam.score > quiz.redTeam.score ? 'blue' : 'draw';

  const result: QuizPKResult = {
    quizId: quiz.id,
    winner,
    scoreRed: quiz.redTeam.score,
    scoreBlue: quiz.blueTeam.score,
    mvp,
    playerStats,
    fastestPlayer: fastestPlayer
      ? { nickname: fastestPlayer.nickname, time: fastestPlayer.fastestAnswer }
      : { nickname: 'N/A', time: 0 },
    longestStreak: longestStreakPlayer
      ? { nickname: longestStreakPlayer.nickname, streak: longestStreakPlayer.longestStreak }
      : { nickname: 'N/A', streak: 0 },
  };

  // Clean up
  quizAnswers.delete(quiz.id);
  return result;
}
