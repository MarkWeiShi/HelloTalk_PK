import { useEffect, useState } from 'react';
import { AppProvider, useApp } from './store';
import { socket } from './socket';
import Lobby from './components/Lobby';
import RoomView from './components/RoomView';
import type {
  Room, RoomUser, ChatMessage, TopicPK,
  QuizPK, TopicPKResult, QuizPKResult, TeamColor, User,
} from '../../shared/types';

function Inner() {
  const { state, dispatch } = useApp();
  const [roomId, setRoomId] = useState<string | null>(null);

  /* ---- socket listeners ---- */
  useEffect(() => {
    function onRoomState(room: Room) {
      dispatch({ type: 'SET_ROOM', payload: room });
    }
    function onUserJoined(user: RoomUser) {
      dispatch({ type: 'USER_JOINED', payload: user });
    }
    function onUserLeft(userId: string) {
      dispatch({ type: 'USER_LEFT', payload: userId });
    }
    function onMessage(msg: ChatMessage) {
      dispatch({ type: 'ADD_MESSAGE', payload: msg });
    }
    function onPkCreated(pk: TopicPK) {
      dispatch({ type: 'SET_TOPIC_PK', payload: pk });
    }
    function onPkUpdated(pk: TopicPK) {
      dispatch({ type: 'UPDATE_TOPIC_PK', payload: pk });
    }
    function onPkEnded(result: TopicPKResult) {
      dispatch({ type: 'END_TOPIC_PK', payload: result });
    }
    function onQuizCreated(quiz: QuizPK) {
      dispatch({ type: 'SET_QUIZ_PK', payload: quiz });
    }
    function onQuizTeamAssigned(data: { team: TeamColor; quiz: QuizPK }) {
      dispatch({ type: 'SET_MY_TEAM', payload: data.team });
      dispatch({ type: 'SET_QUIZ_PK', payload: data.quiz });
      dispatch({ type: 'TOGGLE_UI', payload: { showTeamReveal: true } });
    }
    function onQuizStarted(quiz: QuizPK) {
      dispatch({ type: 'START_QUIZ', payload: quiz });
    }
    function onQuizScoreUpdate(data: { scoreRed: number; scoreBlue: number }) {
      dispatch({ type: 'QUIZ_SCORE_UPDATE', payload: data });
    }
    function onQuizQuestion(quiz: QuizPK) {
      dispatch({ type: 'SET_QUIZ_PK', payload: quiz });
    }
    function onQuizEnded(result: QuizPKResult) {
      dispatch({ type: 'END_QUIZ_PK', payload: result });
    }

    socket.on('room:state', onRoomState);
    socket.on('room:user-joined', onUserJoined);
    socket.on('room:user-left', onUserLeft);
    socket.on('room:message', onMessage);
    socket.on('pk:created', onPkCreated);
    socket.on('pk:updated', onPkUpdated);
    socket.on('pk:ended', onPkEnded);
    socket.on('quiz:created', onQuizCreated);
    socket.on('quiz:team-assigned', onQuizTeamAssigned);
    socket.on('quiz:started', onQuizStarted);
    socket.on('quiz:score-update', onQuizScoreUpdate);
    socket.on('quiz:question', onQuizQuestion);
    socket.on('quiz:ended', onQuizEnded);

    return () => {
      socket.off('room:state', onRoomState);
      socket.off('room:user-joined', onUserJoined);
      socket.off('room:user-left', onUserLeft);
      socket.off('room:message', onMessage);
      socket.off('pk:created', onPkCreated);
      socket.off('pk:updated', onPkUpdated);
      socket.off('pk:ended', onPkEnded);
      socket.off('quiz:created', onQuizCreated);
      socket.off('quiz:team-assigned', onQuizTeamAssigned);
      socket.off('quiz:started', onQuizStarted);
      socket.off('quiz:score-update', onQuizScoreUpdate);
      socket.off('quiz:question', onQuizQuestion);
      socket.off('quiz:ended', onQuizEnded);
    };
  }, [dispatch]);

  /* ---- fetch gifts on room join ---- */
  useEffect(() => {
    if (roomId) {
      fetch('http://localhost:3001/api/gifts')
        .then(r => r.json())
        .then(gifts => dispatch({ type: 'SET_GIFTS', payload: gifts }))
        .catch(() => {});
    }
  }, [roomId, dispatch]);

  /* ---- join room handler ---- */
  function handleJoin(user: User, id: string) {
    dispatch({ type: 'SET_USER', payload: user });
    setRoomId(id);

    // Ensure connected before emitting
    if (socket.connected) {
      socket.emit('room:join', { roomId: id, user });
    } else {
      socket.once('connect', () => {
        socket.emit('room:join', { roomId: id, user });
      });
      socket.connect();
    }
  }

  return (
    <div className="phone-frame">
      {!roomId ? (
        <Lobby onJoin={handleJoin} />
      ) : (
        <RoomView roomId={roomId} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Inner />
    </AppProvider>
  );
}
