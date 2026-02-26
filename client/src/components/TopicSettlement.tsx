import React from 'react';
import { useApp } from '../store';
import { TopicPKResult } from '../../../shared/types';

interface TopicSettlementProps {
  onClose: () => void;
  onPlayAgain: () => void;
}

const CONFETTI_COLORS = ['#F44336', '#2196F3', '#FFD700', '#4CAF50', '#FF9800', '#E91E63', '#9C27B0'];

function Confetti() {
  const pieces = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 3,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    rotation: Math.random() * 360,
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

export default function TopicSettlement({ onClose, onPlayAgain }: TopicSettlementProps) {
  const { state, dispatch } = useApp();
  const result = state.topicPKResult;

  if (!result) return null;

  const winnerLabel =
    result.winner === 'red' ? '🔴 红方胜利！' :
    result.winner === 'blue' ? '🔵 蓝方胜利！' : '⚖️ 势均力敌！';

  const winnerClass =
    result.winner === 'red' ? 'red' :
    result.winner === 'blue' ? 'blue' : 'draw';

  const medals = ['🥇', '🥈', '🥉'];
  const medalClasses = ['gold', 'silver', 'bronze'];

  return (
    <div className="settlement-overlay">
      <Confetti />
      <div className="settlement-card">
        <div className="settlement-trophy">🏆</div>
        <div className={`settlement-winner ${winnerClass}`}>{winnerLabel}</div>

        <div className="settlement-scores">
          <div className={`settlement-team ${result.winner === 'red' || result.winner === 'draw' ? 'winner' : 'loser'}`}>
            {result.winner === 'red' && <div className="settlement-crown">👑</div>}
            <div className="settlement-team-name" style={{ color: 'var(--red-team)' }}>🔴 红方</div>
            <div className="settlement-team-name text-sm">{result.optionRed}</div>
            <div className="settlement-team-score">{result.scoreRed.toLocaleString()}</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span className="text-muted">VS</span>
          </div>

          <div className={`settlement-team ${result.winner === 'blue' || result.winner === 'draw' ? 'winner' : 'loser'}`}>
            {result.winner === 'blue' && <div className="settlement-crown">👑</div>}
            <div className="settlement-team-name" style={{ color: 'var(--blue-team)' }}>🔵 蓝方</div>
            <div className="settlement-team-name text-sm">{result.optionBlue}</div>
            <div className="settlement-team-score">{result.scoreBlue.toLocaleString()}</div>
          </div>
        </div>

        <div className="settlement-divider">— 最终比分 —</div>

        {result.topContributors.length > 0 && (
          <div className="settlement-contributors">
            <h3>⭐ 贡献之星</h3>
            <div className="contributor-list">
              {result.topContributors.map((c, i) => (
                <div key={c.userId} className="contributor">
                  <div className={`contributor-avatar ${medalClasses[i] || ''}`}>{c.avatar}</div>
                  <span className="contributor-name">{medals[i]} {c.nickname}</span>
                  <span className="contributor-score text-gold">贡献{c.score}分</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="settlement-badge">
          🏅 {result.winner === 'draw' ? '势均力敌徽章' : '胜利光环 24H'}
        </div>

        <div className="settlement-actions">
          <button className="btn btn-outline" onClick={() => {
            dispatch({ type: 'RESET_PK' });
            onClose();
          }}>
            返回房间
          </button>
          <button className="btn btn-primary" onClick={() => {
            dispatch({ type: 'RESET_PK' });
            onPlayAgain();
          }}>
            🔄 再来一局
          </button>
          <button className="btn btn-gold btn-sm">📤 分享战绩</button>
        </div>
      </div>
    </div>
  );
}
