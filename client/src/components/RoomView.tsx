import React, { useState } from 'react';
import { useApp } from '../store';
import { socket } from '../socket';
import PKProgressBar from './PKProgressBar';
import MicGrid from './MicGrid';
import ChatFeed from './ChatFeed';
import CreatePKModal from './CreatePKModal';
import CreateQuizModal from './CreateQuizModal';
import TeamChoiceModal from './TeamChoiceModal';
import TeamRevealModal from './TeamRevealModal';
import GiftPanel from './GiftPanel';
import TopicSettlement from './TopicSettlement';
import QuizSettlement from './QuizSettlement';
import QuizGame from './QuizGame';

interface RoomViewProps {
  roomId: string;
}

export default function RoomView({ roomId }: RoomViewProps) {
  const { state, dispatch } = useApp();
  const { room, topicPK, quizPK, showCreatePK, showCreateQuiz, showGiftPanel, showTeamChoice, showTeamReveal, showSettlement, myTeam } = state;
  const [chatInput, setChatInput] = useState('');
  const [showPKMenu, setShowPKMenu] = useState(false);

  if (!room) return <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>连接中...</div>;

  const isQuizActive = quizPK?.status === 'active';
  const isHost = room.users.find(u => u.id === state.currentUser?.id)?.isHost;

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    socket.emit('room:message', { roomId, text: chatInput.trim() });
    setChatInput('');
  };

  return (
    <>
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
      </div>

      {/* Room Header */}
      <div className="room-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="room-name">{room.name}</span>
          <span className="live-badge">
            <span className="live-dot" />
            直播中
          </span>
        </div>
        <div className="room-header-actions">
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {room.users.length}人
          </span>
          <button className="icon-btn">📤</button>
          <button className="icon-btn">⋯</button>
        </div>
      </div>

      {/* PK Progress Bar (Topic PK) */}
      {topicPK && <PKProgressBar />}

      {/* Main Content Area */}
      {isQuizActive ? (
        /* Quiz Mode */
        <QuizGame roomId={roomId} />
      ) : (
        /* Normal / Topic PK Mode */
        <>
          <MicGrid />
          <ChatFeed />

          {/* Bottom Action Bar */}
          <div className="bottom-bar">
            <button className="icon-btn" onClick={() => {
              socket.emit('room:message', { roomId, text: '🎵' });
            }}>🎵</button>

            <div className="bottom-bar-center">
              {topicPK?.status === 'active' && !myTeam ? (
                /* Join team buttons */
                <>
                  <button className="btn btn-red btn-sm" onClick={() => dispatch({ type: 'TOGGLE_UI', payload: { showTeamChoice: true }})}>
                    加入红方 ▸
                  </button>
                  <button className="btn btn-blue btn-sm" onClick={() => dispatch({ type: 'TOGGLE_UI', payload: { showTeamChoice: true }})}>
                    加入蓝方 ▸
                  </button>
                </>
              ) : topicPK?.status === 'active' && myTeam ? (
                /* Already joined - show chat input */
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <input
                    className="form-input"
                    placeholder="发条消息..."
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendMessage()}
                    style={{ width: 160, padding: '6px 10px', fontSize: 13 }}
                  />
                  <button className="btn btn-primary btn-sm" onClick={sendMessage}>发送</button>
                </div>
              ) : (
                /* No PK - show create PK / chat */
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <input
                    className="form-input"
                    placeholder="发条消息..."
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendMessage()}
                    style={{ width: 120, padding: '6px 10px', fontSize: 13 }}
                  />
                  <button className="btn btn-primary btn-sm" onClick={sendMessage}>发送</button>
                  <div style={{ position: 'relative' }}>
                    <button className="btn btn-primary btn-sm" onClick={() => setShowPKMenu(!showPKMenu)}>
                      ⚔️ PK
                    </button>
                    {showPKMenu && (
                      <div style={{
                        position: 'absolute', bottom: '100%', right: 0, marginBottom: 4,
                        background: 'var(--bg-card)', borderRadius: 'var(--radius-md)',
                        padding: 4, minWidth: 140, boxShadow: 'var(--shadow)',
                        border: '1px solid rgba(255,255,255,0.1)',
                      }}>
                        <button
                          style={{
                            display: 'block', width: '100%', padding: '10px 12px',
                            background: 'none', border: 'none', color: 'var(--text-primary)',
                            fontSize: 14, cursor: 'pointer', textAlign: 'left', borderRadius: 8,
                          }}
                          onClick={() => { setShowPKMenu(false); dispatch({ type: 'TOGGLE_UI', payload: { showCreatePK: true } }); }}
                          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                        >
                          ⚔️ 话题PK
                        </button>
                        <button
                          style={{
                            display: 'block', width: '100%', padding: '10px 12px',
                            background: 'none', border: 'none', color: 'var(--text-primary)',
                            fontSize: 14, cursor: 'pointer', textAlign: 'left', borderRadius: 8,
                          }}
                          onClick={() => { setShowPKMenu(false); dispatch({ type: 'TOGGLE_UI', payload: { showCreateQuiz: true } }); }}
                          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                        >
                          🧠 组队答题
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button className="icon-btn" onClick={() => {
              if (topicPK?.status === 'active') {
                dispatch({ type: 'TOGGLE_UI', payload: { showGiftPanel: true } });
              }
            }}>
              🎁
            </button>
          </div>
        </>
      )}

      {/* ---- Modals / Overlays ---- */}
      {showCreatePK && (
        <CreatePKModal roomId={roomId} onClose={() => dispatch({ type: 'TOGGLE_UI', payload: { showCreatePK: false }})} />
      )}

      {showCreateQuiz && (
        <CreateQuizModal roomId={roomId} onClose={() => dispatch({ type: 'TOGGLE_UI', payload: { showCreateQuiz: false }})} />
      )}

      {showTeamChoice && topicPK && (
        <TeamChoiceModal roomId={roomId} onClose={() => dispatch({ type: 'TOGGLE_UI', payload: { showTeamChoice: false }})} />
      )}

      {showTeamReveal && quizPK && (
        <TeamRevealModal
          roomId={roomId}
          onConfirm={() => dispatch({ type: 'TOGGLE_UI', payload: { showTeamReveal: false }})}
        />
      )}

      {showGiftPanel && topicPK && (
        <GiftPanel roomId={roomId} onClose={() => dispatch({ type: 'TOGGLE_UI', payload: { showGiftPanel: false }})} />
      )}

      {showSettlement === 'topic' && (
        <TopicSettlement
          onClose={() => dispatch({ type: 'TOGGLE_UI', payload: { showSettlement: null }})}
          onPlayAgain={() => dispatch({ type: 'TOGGLE_UI', payload: { showSettlement: null, showCreatePK: true }})}
        />
      )}

      {showSettlement === 'quiz' && (
        <QuizSettlement
          onClose={() => dispatch({ type: 'TOGGLE_UI', payload: { showSettlement: null }})}
          onPlayAgain={() => dispatch({ type: 'TOGGLE_UI', payload: { showSettlement: null, showCreateQuiz: true }})}
        />
      )}
    </>
  );
}
