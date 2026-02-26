import React from 'react';
import { useApp } from '../store';
import { socket } from '../socket';
import { TeamColor } from '../../../shared/types';

interface TeamChoiceModalProps {
  roomId: string;
  onClose: () => void;
}

export default function TeamChoiceModal({ roomId, onClose }: TeamChoiceModalProps) {
  const { state, dispatch } = useApp();
  const { topicPK, myTeam } = state;

  if (!topicPK) return null;

  const handleJoin = (team: TeamColor) => {
    socket.emit('pk:join-team', { roomId, team });
    dispatch({ type: 'SET_MY_TEAM', payload: team });
    onClose();
  };

  if (myTeam) {
    // Already joined
    onClose();
    return null;
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="bottom-sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-handle" />
        <h3 style={{ textAlign: 'center' }}>选择你的阵营</h3>
        <p className="text-center text-muted text-sm" style={{ marginTop: 4 }}>
          加入阵营为Ta助力，评论免费 · 礼物加分
        </p>

        <div className="team-choice-cards">
          <div className="team-choice-card red" onClick={() => handleJoin('red')}>
            <div className="team-choice-emoji">🔴</div>
            <div className="team-choice-name" style={{ color: 'var(--red-team)' }}>红方</div>
            <div className="team-choice-score">{topicPK.scoreRed}分</div>
            <div className="team-choice-members">{topicPK.redMembers.length}人已加入</div>
            <div className="team-choice-tagline">{topicPK.optionRed}</div>
            <div className="team-choice-actions">
              <button className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                免费加入
              </button>
              <button className="btn btn-red btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                🎁 送礼助攻
              </button>
            </div>
          </div>

          <div className="team-choice-card blue" onClick={() => handleJoin('blue')}>
            <div className="team-choice-emoji">🔵</div>
            <div className="team-choice-name" style={{ color: 'var(--blue-team)' }}>蓝方</div>
            <div className="team-choice-score">{topicPK.scoreBlue}分</div>
            <div className="team-choice-members">{topicPK.blueMembers.length}人已加入</div>
            <div className="team-choice-tagline">{topicPK.optionBlue}</div>
            <div className="team-choice-actions">
              <button className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                免费加入
              </button>
              <button className="btn btn-blue btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                🎁 送礼助攻
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-muted text-sm">
          ⚡ 评论加入得5分 · 礼物按价值折算积分
        </p>
      </div>
    </div>
  );
}
