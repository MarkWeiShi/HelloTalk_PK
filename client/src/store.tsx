import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import {
  Room, RoomUser, TopicPK, QuizPK, ChatMessage, User,
  TopicPKResult, QuizPKResult, TeamColor, Gift,
} from '../../../shared/types';

// ---- State Shape ----
export interface AppState {
  currentUser: User | null;
  room: Room | null;
  topicPK: TopicPK | null;
  quizPK: QuizPK | null;
  messages: ChatMessage[];
  topicPKResult: TopicPKResult | null;
  quizPKResult: QuizPKResult | null;
  myTeam: TeamColor | null;
  // UI state
  showCreatePK: boolean;
  showCreateQuiz: boolean;
  showGiftPanel: boolean;
  showTeamChoice: boolean;
  showTeamReveal: boolean;
  showSettlement: 'topic' | 'quiz' | null;
  gifts: Gift[];
}

export const initialState: AppState = {
  currentUser: null,
  room: null,
  topicPK: null,
  quizPK: null,
  messages: [],
  topicPKResult: null,
  quizPKResult: null,
  myTeam: null,
  showCreatePK: false,
  showCreateQuiz: false,
  showGiftPanel: false,
  showTeamChoice: false,
  showTeamReveal: false,
  showSettlement: null,
  gifts: [],
};

// ---- Actions ----
export type AppAction =
  | { type: 'SET_USER'; payload: User }
  | { type: 'SET_ROOM'; payload: Room }
  | { type: 'USER_JOINED'; payload: RoomUser }
  | { type: 'USER_LEFT'; payload: string }
  | { type: 'ADD_MESSAGE'; payload: ChatMessage }
  | { type: 'SET_TOPIC_PK'; payload: TopicPK }
  | { type: 'UPDATE_TOPIC_PK'; payload: TopicPK }
  | { type: 'END_TOPIC_PK'; payload: TopicPKResult }
  | { type: 'SET_QUIZ_PK'; payload: QuizPK }
  | { type: 'START_QUIZ'; payload: QuizPK }
  | { type: 'QUIZ_SCORE_UPDATE'; payload: { scoreRed: number; scoreBlue: number } }
  | { type: 'END_QUIZ_PK'; payload: QuizPKResult }
  | { type: 'SET_MY_TEAM'; payload: TeamColor }
  | { type: 'SET_GIFTS'; payload: Gift[] }
  | { type: 'TOGGLE_UI'; payload: Partial<Pick<AppState, 'showCreatePK' | 'showCreateQuiz' | 'showGiftPanel' | 'showTeamChoice' | 'showTeamReveal' | 'showSettlement'>> }
  | { type: 'RESET_PK' }
  | { type: 'RESET_QUIZ' };

// ---- Reducer ----
export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, currentUser: action.payload };
    case 'SET_ROOM':
      return { ...state, room: action.payload, messages: action.payload.messages, topicPK: action.payload.topicPK || null, quizPK: action.payload.quizPK || null };
    case 'USER_JOINED':
      if (!state.room) return state;
      return { ...state, room: { ...state.room, users: [...state.room.users.filter(u => u.id !== action.payload.id), action.payload] } };
    case 'USER_LEFT':
      if (!state.room) return state;
      return { ...state, room: { ...state.room, users: state.room.users.filter(u => u.id !== action.payload) } };
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload].slice(-100) };
    case 'SET_TOPIC_PK':
      return { ...state, topicPK: action.payload, showTeamChoice: true };
    case 'UPDATE_TOPIC_PK':
      return { ...state, topicPK: action.payload };
    case 'END_TOPIC_PK':
      return { ...state, topicPKResult: action.payload, showSettlement: 'topic', showTeamChoice: false, showGiftPanel: false };
    case 'SET_QUIZ_PK':
      return { ...state, quizPK: action.payload };
    case 'START_QUIZ':
      return { ...state, quizPK: action.payload, showTeamReveal: false };
    case 'QUIZ_SCORE_UPDATE':
      if (!state.quizPK) return state;
      return { ...state, quizPK: { ...state.quizPK, redTeam: { ...state.quizPK.redTeam, score: action.payload.scoreRed }, blueTeam: { ...state.quizPK.blueTeam, score: action.payload.scoreBlue } } };
    case 'END_QUIZ_PK':
      return { ...state, quizPKResult: action.payload, showSettlement: 'quiz' };
    case 'SET_MY_TEAM':
      return { ...state, myTeam: action.payload };
    case 'SET_GIFTS':
      return { ...state, gifts: action.payload };
    case 'TOGGLE_UI':
      return { ...state, ...action.payload };
    case 'RESET_PK':
      return { ...state, topicPK: null, topicPKResult: null, myTeam: null, showSettlement: null, showTeamChoice: false };
    case 'RESET_QUIZ':
      return { ...state, quizPK: null, quizPKResult: null, myTeam: null, showSettlement: null, showTeamReveal: false };
    default:
      return state;
  }
}

// ---- Context ----
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}>({ state: initialState, dispatch: () => {} });

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
