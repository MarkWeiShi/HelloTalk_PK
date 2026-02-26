import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../store';
import { socket } from '../socket';
import { QuizQuestion } from '../../../shared/types';

interface QuizGameProps {
  roomId: string;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizGame({ roomId }: QuizGameProps) {
  const { state } = useApp();
  const { quizPK, myTeam } = state;

  const [currentQuestion, setCurrentQuestion] = useState<{
    index: number;
    question: Omit<QuizQuestion, 'correctIndex'>;
    timeLimit: number;
  } | null>(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerResult, setAnswerResult] = useState<'correct' | 'wrong' | null>(null);
  const [correctIndex, setCorrectIndex] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [showStreak, setShowStreak] = useState(false);

  // Listen for questions
  useEffect(() => {
    const handleQuestion = (data: { index: number; question: Omit<QuizQuestion, 'correctIndex'>; timeLimit: number }) => {
      setCurrentQuestion(data);
      setTimeLeft(data.timeLimit);
      setSelectedAnswer(null);
      setAnswerResult(null);
      setCorrectIndex(null);
    };

    const handleAnswerResult = (data: { userId: string; nickname: string; isCorrect: boolean; questionIndex: number }) => {
      if (data.userId === state.currentUser?.id) {
        if (data.isCorrect) {
          setAnswerResult('correct');
          setStreak(prev => {
            const newStreak = prev + 1;
            if (newStreak >= 3) {
              setShowStreak(true);
              setTimeout(() => setShowStreak(false), 2000);
            }
            return newStreak;
          });
        } else {
          setAnswerResult('wrong');
          setStreak(0);
        }
      }
    };

    socket.on('quiz:question', handleQuestion);
    socket.on('quiz:answer-result', handleAnswerResult);

    return () => {
      socket.off('quiz:question', handleQuestion);
      socket.off('quiz:answer-result', handleAnswerResult);
    };
  }, [state.currentUser?.id]);

  // Countdown timer
  useEffect(() => {
    if (!currentQuestion || selectedAnswer !== null) return;
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQuestion, selectedAnswer, timeLeft]);

  const handleAnswer = useCallback((answerIndex: number) => {
    if (selectedAnswer !== null || !currentQuestion || timeLeft <= 0) return;
    setSelectedAnswer(answerIndex);

    const startTime = Date.now();
    socket.emit('quiz:answer', {
      roomId,
      questionIndex: currentQuestion.index,
      answerIndex,
      timeSpent: (currentQuestion.timeLimit - timeLeft) * 1000,
    });
  }, [selectedAnswer, currentQuestion, timeLeft, roomId]);

  if (!quizPK || quizPK.status !== 'active') return null;

  const getOptionClass = (i: number) => {
    if (selectedAnswer === null) return '';
    if (answerResult === 'correct' && selectedAnswer === i) return 'correct';
    if (answerResult === 'wrong' && selectedAnswer === i) return 'wrong';
    if (answerResult === 'wrong' && correctIndex === i) return 'correct';
    return 'disabled';
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Team Scores */}
      <div className="quiz-scores" style={{ position: 'relative' }}>
        <div className="quiz-team-half red">
          <div className="quiz-team-info">红队 {quizPK.redTeam.members.length}人</div>
          <div className="quiz-team-correct" style={{ color: 'var(--red-team)' }}>
            {quizPK.redTeam.score}题
          </div>
        </div>
        <div className="quiz-vs-divider">VS</div>
        <div className="quiz-team-half blue">
          <div className="quiz-team-info">蓝队 {quizPK.blueTeam.members.length}人</div>
          <div className="quiz-team-correct" style={{ color: 'var(--blue-team)' }}>
            {quizPK.blueTeam.score}题
          </div>
        </div>
      </div>

      {/* Question */}
      {currentQuestion ? (
        <>
          <div className="quiz-question-card">
            <div className="quiz-progress">
              第{currentQuestion.index + 1}题 / 共{quizPK.questionCount}题
            </div>
            <div className="quiz-topic-tag">{currentQuestion.question.topic}</div>
            <div className="quiz-question-text">{currentQuestion.question.text}</div>
            <div className={`quiz-timer ${
              myTeam === 'red' ? 'red-border' : 'blue-border'
            }`} style={{
              borderColor: timeLeft <= 5 ? 'var(--red-team)' : undefined,
              color: timeLeft <= 5 ? 'var(--red-team)' : undefined,
            }}>
              {timeLeft}
            </div>
          </div>

          {/* Options */}
          <div className="quiz-options">
            {currentQuestion.question.options.map((opt, i) => (
              <button
                key={i}
                className={`quiz-option ${getOptionClass(i)} ${selectedAnswer === i ? 'selected' : ''}`}
                onClick={() => handleAnswer(i)}
                disabled={selectedAnswer !== null || timeLeft <= 0}
              >
                <span className="quiz-option-letter">{LETTERS[i]}</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>

          {/* Streak notification */}
          {showStreak && (
            <div style={{
              position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
              fontSize: 24, fontWeight: 800, color: 'var(--gold)',
              textShadow: '0 0 20px rgba(255,215,0,0.6)',
              animation: 'scaleIn 0.3s ease',
              zIndex: 10,
            }}>
              🔥 {streak}连击！
            </div>
          )}

          {/* Timeout */}
          {timeLeft <= 0 && selectedAnswer === null && (
            <div style={{ textAlign: 'center', padding: 12, color: 'var(--text-muted)' }}>
              ⏰ 已超时
            </div>
          )}
        </>
      ) : (
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: 8,
        }}>
          <div style={{ fontSize: 32 }}>⏳</div>
          <div style={{ color: 'var(--text-muted)' }}>等待下一题...</div>
        </div>
      )}

      {/* Bottom notice */}
      <div style={{
        padding: '8px 16px', textAlign: 'center', fontSize: 12,
        color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.06)',
      }}>
        🎙️ 答题中，麦克风已静音 &nbsp;&nbsp;
        <span style={{ display: 'inline-flex', gap: 8 }}>👍 🔥 💪 ✨</span>
      </div>
    </div>
  );
}
