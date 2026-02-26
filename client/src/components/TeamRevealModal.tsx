import React from 'react';
import { useApp } from '../store';
import { TeamColor } from '../../../shared/types';

interface TeamRevealModalProps {
  roomId: string;
  onConfirm: () => void;
}

export default function TeamRevealModal({ roomId, onConfirm }: TeamRevealModalProps) {
  const { state } = useApp();
  const { myTeam, room, quizPK } = state;

  if (!myTeam || !room || !quizPK) return null;

  const teamMembers = room.users.filter(u => u.team === myTeam && u.id !== state.currentUser?.id);
  const otherTeam: TeamColor = myTeam === 'red' ? 'blue' : 'red';

  return (
    <div className="overlay center">
      <div className="modal-card">
        <div className="team-reveal">
          <div className="team-reveal-shield">
            {myTeam === 'red' ? '🛡️' : '🛡️'}
          </div>
          <div className="team-reveal-label">你已被随机分配到</div>
          <div className={`team-reveal-name ${myTeam}`}>
            {myTeam === 'red' ? '🔴 红队！' : '🔵 蓝队！'}
          </div>

          <div className="team-members-row">
            {teamMembers.slice(0, 3).map(u => (
              <div key={u.id} className="team-member-avatar">{u.avatar}</div>
            ))}
            {teamMembers.length > 3 && (
              <div className="team-member-avatar" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                +{teamMembers.length - 3}
              </div>
            )}
          </div>
          <div className="text-muted text-sm">
            共{teamMembers.length + 1}人
          </div>

          <div className={`team-mission ${myTeam}`}>
            带领你的队伍赢得胜利！你是{myTeam === 'red' ? '红' : '蓝'}队的关键！
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
            <button
              className={`btn ${myTeam === 'red' ? 'btn-red' : 'btn-blue'} btn-lg`}
              onClick={onConfirm}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              ⚔️ 为{myTeam === 'red' ? '红' : '蓝'}队出战！
            </button>
            <button
              className="btn btn-outline btn-sm"
              style={{ width: '100%', justifyContent: 'center', fontSize: 11 }}
              onClick={() => {
                // Switch team - would need gift/comment in real app
                import('../socket').then(({ socket }) => {
                  socket.emit('quiz:switch-team', { roomId, method: 'comment' });
                });
                onConfirm();
              }}
            >
              🔄 换到{otherTeam === 'red' ? '红' : '蓝'}队（需100金币或评论）
            </button>
          </div>

          <div className="countdown-text">5秒后自动确认加入</div>
        </div>
      </div>
    </div>
  );
}
