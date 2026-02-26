// ==========================================
// HelloTalk Team PK - Shared Types
// ==========================================

// ---- Common ----
export type TeamColor = 'red' | 'blue';

export interface User {
  id: string;
  nickname: string;
  avatar: string; // URL or emoji placeholder
  coins: number;
}

export interface RoomUser extends User {
  team?: TeamColor;
  isHost: boolean;
  isOnMic: boolean;
  micSlot?: number; // 0-7 (0-3 red, 4-7 blue)
}

// ---- Scene A: Topic Voting PK ----
export interface TopicPK {
  id: string;
  roomId: string;
  topic: string;
  optionRed: string;  // 正方选项
  optionBlue: string; // 反方选项
  duration: number;   // seconds
  startTime: number;  // timestamp
  endTime: number;    // timestamp
  status: 'waiting' | 'active' | 'ended';
  scoreRed: number;
  scoreBlue: number;
  redMembers: string[];   // user IDs
  blueMembers: string[];  // user IDs
  contributions: Contribution[];
}

export interface Contribution {
  userId: string;
  nickname: string;
  avatar: string;
  team: TeamColor;
  score: number;
}

// ---- Scene B: Team Quiz PK ----
export interface QuizPK {
  id: string;
  roomId: string;
  questionCount: number;  // 5/10/20
  allowMidJoin: boolean;
  status: 'waiting' | 'active' | 'ended';
  currentQuestionIndex: number;
  questions: QuizQuestion[];
  startTime: number;
  redTeam: QuizTeam;
  blueTeam: QuizTeam;
}

export interface QuizTeam {
  members: string[];          // user IDs
  correctQuestions: number[];  // question indices answered correctly (de-duped)
  score: number;
}

export interface QuizQuestion {
  id: string;
  topic: string;        // e.g. "🏔️ 冬奥知识"
  text: string;
  options: string[];     // A, B, C, D
  correctIndex: number;  // 0-3
  timeLimit: number;     // seconds per question (default 15)
}

export interface QuizAnswer {
  userId: string;
  questionIndex: number;
  answerIndex: number;
  timeSpent: number; // milliseconds
  isCorrect: boolean;
}

export interface QuizPlayerStats {
  userId: string;
  nickname: string;
  avatar: string;
  team: TeamColor;
  correctCount: number;
  totalAnswered: number;
  fastestAnswer: number; // ms
  longestStreak: number;
}

// ---- Gifts ----
export interface Gift {
  id: string;
  name: string;
  icon: string;
  price: number;       // coins
  teamBonus?: number;  // team PK bonus points (price × multiplier)
  isTeamGift: boolean;
}

// ---- Comments ----
export interface ChatMessage {
  id: string;
  userId: string;
  nickname: string;
  avatar: string;
  text: string;
  team?: TeamColor;
  isSystem: boolean;
  timestamp: number;
}

// ---- Room ----
export interface Room {
  id: string;
  name: string;
  hostId: string;
  users: RoomUser[];
  messages: ChatMessage[];
  topicPK?: TopicPK;
  quizPK?: QuizPK;
}

// ---- Settlement ----
export interface TopicPKResult {
  pkId: string;
  winner: TeamColor | 'draw';
  scoreRed: number;
  scoreBlue: number;
  topContributors: Contribution[];
  topic: string;
  optionRed: string;
  optionBlue: string;
}

export interface QuizPKResult {
  quizId: string;
  winner: TeamColor | 'draw';
  scoreRed: number;
  scoreBlue: number;
  mvp: QuizPlayerStats;
  playerStats: QuizPlayerStats[];
  fastestPlayer: { nickname: string; time: number };
  longestStreak: { nickname: string; streak: number };
}

// ---- Socket Events ----
export interface ServerToClientEvents {
  // Room
  'room:state': (room: Room) => void;
  'room:user-joined': (user: RoomUser) => void;
  'room:user-left': (userId: string) => void;
  'room:message': (message: ChatMessage) => void;

  // Topic PK
  'pk:created': (pk: TopicPK) => void;
  'pk:updated': (pk: TopicPK) => void;
  'pk:ended': (result: TopicPKResult) => void;
  'pk:gift-effect': (data: { userId: string; gift: Gift; team: TeamColor }) => void;

  // Quiz PK
  'quiz:created': (quiz: QuizPK) => void;
  'quiz:team-assigned': (data: { userId: string; team: TeamColor }) => void;
  'quiz:started': (quiz: QuizPK) => void;
  'quiz:question': (data: { index: number; question: Omit<QuizQuestion, 'correctIndex'>; timeLimit: number }) => void;
  'quiz:answer-result': (data: { userId: string; nickname: string; team: TeamColor; isCorrect: boolean; questionIndex: number }) => void;
  'quiz:score-update': (data: { scoreRed: number; scoreBlue: number }) => void;
  'quiz:ended': (result: QuizPKResult) => void;

  // Errors
  'error': (message: string) => void;
}

export interface ClientToServerEvents {
  // Room
  'room:join': (data: { roomId: string; user: User }) => void;
  'room:leave': (data: { roomId: string }) => void;
  'room:message': (data: { roomId: string; text: string }) => void;
  'room:mic-toggle': (data: { roomId: string; slot: number }) => void;

  // Topic PK
  'pk:create': (data: { roomId: string; topic: string; optionRed: string; optionBlue: string; duration: number }) => void;
  'pk:join-team': (data: { roomId: string; team: TeamColor }) => void;
  'pk:send-gift': (data: { roomId: string; giftId: string; team: TeamColor; quantity: number }) => void;

  // Quiz PK
  'quiz:create': (data: { roomId: string; questionCount: number; allowMidJoin: boolean }) => void;
  'quiz:answer': (data: { roomId: string; questionIndex: number; answerIndex: number; timeSpent: number }) => void;
  'quiz:switch-team': (data: { roomId: string; method: 'gift' | 'comment' }) => void;
}
