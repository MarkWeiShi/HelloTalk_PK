import React from 'react';
import { useApp } from '../store';

export default function MicGrid() {
  const { state } = useApp();
  const { room, topicPK } = state;

  if (!room) return null;

  // 8 mic slots: 0-3 red team, 4-7 blue team
  const slots = Array.from({ length: 8 }, (_, i) => {
    const user = room.users.find(u => u.micSlot === i);
    const isRedSlot = i < 4;
    return { index: i, user, isRedSlot };
  });

  return (
    <div className="mic-grid">
      {slots.map(({ index, user, isRedSlot }) => (
        <div
          key={index}
          className={`mic-slot ${isRedSlot ? 'red-team' : 'blue-team'} ${!user ? 'empty' : ''}`}
        >
          {user ? (
            <>
              <div className={`mic-avatar ${isRedSlot ? 'red-ring' : 'blue-ring'}`}>
                {user.avatar}
              </div>
              <div className="mic-name">
                {isRedSlot ? '🔴' : '🔵'} {user.nickname}
              </div>
            </>
          ) : (
            <>
              <div className="mic-add" style={{
                borderColor: isRedSlot ? 'rgba(244,67,54,0.3)' : 'rgba(33,150,243,0.3)',
                color: isRedSlot ? 'var(--red-team)' : 'var(--blue-team)',
              }}>+</div>
              <div className="mic-name" style={{ color: isRedSlot ? 'var(--red-team)' : 'var(--blue-team)' }}>
                {isRedSlot ? '红方' : '蓝方'}麦位
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
