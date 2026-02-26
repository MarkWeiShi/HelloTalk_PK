import React from 'react';
import { useApp } from '../store';

const CONFETTI_COLORS = ['#F44336', '#2196F3', '#FFD700', '#4CAF50', '#FF9800', '#E91E63'];

function Confetti() {
  const pieces = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 3,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    size: 6 + Math.random() * 8,
  }));

  return (
    <div className="confetti-container">
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            backgroundColor: p.color,
            width: p.size,
            height: p.size,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
          }}
        />
      ))}
    </div>
  );
}

interface QuizSettlementProps {
  onClose: () => void;
  onPlayAgain: () => void;
}

export default function QuizSettlement({ onClose, onPlayAgain }: QuizSettlementProps) {
  const { state, dispatch } = useApp();
  const result = state.quizPKResult;

  if (!result) return null;

  const winnerLabel =
    result.winner === 'red' ? '🏆 红队获胜！' :
    result.winner === 'blue' ? '🏆 蓝队获胜！' : '⚖️ 平局！';

  const winnerClass =
    result.winner === 'red' ? 'red' :
    result.winner === 'blue' ? 'blue' : 'draw';

  const redPlayers = result.playerStats.filter(p => p.team === 'red').sort((a, b) => b.correctCount - a.correctCount);
  const bluePlayers = result.playerStats.filter(p => p.team === 'blue').sort((a, b) => b.correctCount - a.correctCount);

  return (
    <div className="settlement-overlay">
      <Confetti />
      <div className="settlement-card" style={{ maxHeight: '90%', overflowY: 'auto' }}>
        <div className="settlement-trophy">🏆</div>
        <div className={`settlement-winner ${winnerClass}`}>{winnerLabel}</div>
        <div style={{ fontSize: 16, color: 'var(--text-secondary)', marginTop: 4 }}>
          答对 {result.scoreRed} VS {result.scoreBlue} 题
        </div>

        {/* MVP Spotlight */}
        {result.mvp && (
          <div className="mvp-spotlight">
            <div className="mvp-title">🌟 本局学霸 MVP</div>
            <div className="mvp-avatar">{result.mvp.avatar}</div>
            <div className="mvp-name">{result.mvp.nickname}</div>
            <div className="mvp-stats">
              答对 {result.mvp.correctCount}/{result.mvp.totalAnswered} 题 ·
              准确率 {result.mvp.totalAnswered > 0
                ? Math.round((result.mvp.correctCount / result.mvp.totalAnswered) * 100)
                : 0}%
            </div>
            <div className="mvp-badge">👑 知识大神</div>
          </div>
        )}

        {/* Team Breakdown */}
        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{
              fontSize: 13, fontWeight: 600, color: 'var(--red-team)',
              marginBottom: 8, textAlign: 'center',
            }}>
              🔴 红队 {result.winner === 'red' && '👑'}
            </div>
            {redPlayers.map(p => (
              <div key={p.userId} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '4px 8px', fontSize: 12, marginBottom: 4,
                background: 'rgba(244,67,54,0.06)', borderRadius: 'var(--radius-sm)',
              }}>
                <span>{p.avatar}</span>
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.nickname}</span>
                <span style={{ color: 'var(--text-muted)' }}>答对{p.correctCount}题</span>
              </div>
            ))}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{
              fontSize: 13, fontWeight: 600, color: 'var(--blue-team)',
              marginBottom: 8, textAlign: 'center',
            }}>
              🔵 蓝队 {result.winner === 'blue' && '👑'}
            </div>
            {bluePlayers.map(p => (
              <div key={p.userId} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '4px 8px', fontSize: 12, marginBottom: 4,
                background: 'rgba(33,150,243,0.06)', borderRadius: 'var(--radius-sm)',
              }}>
                <span>{p.avatar}</span>
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.nickname}</span>
                <span style={{ color: 'var(--text-muted)' }}>答对{p.correctCount}题</span>
              </div>
            ))}
          </div>
        </div>

        {/* Fun Stats */}
        <div className="fun-stats">
          <span>⚡ 最快: {result.fastestPlayer.nickname} {(result.fastestPlayer.time / 1000).toFixed(1)}秒</span>
          <span>🔥 连击: {result.longestStreak.nickname} {result.longestStreak.streak}连</span>
        </div>

        {/* Reward */}
        <div className="settlement-badge">🎖️ 限定「答题达人」头像框 (24H)</div>

        <div className="settlement-actions">
          <button className="btn btn-outline" onClick={() => {
            dispatch({ type: 'RESET_QUIZ' });
            onClose();
          }}>
            返回房间
          </button>
          <button className="btn btn-primary" onClick={() => {
            dispatch({ type: 'RESET_QUIZ' });
            onPlayAgain();
          }}>
            🔁 再来一局
          </button>
          <button className="btn btn-gold btn-sm">📤 分享成绩</button>
        </div>
      </div>
    </div>
  );
}
