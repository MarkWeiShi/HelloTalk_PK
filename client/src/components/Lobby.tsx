import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../../../shared/types';

const AVATARS = ['😀', '😎', '🥳', '🤩', '😻', '🦊', '🐼', '🦁', '🐯', '🐶', '🐱', '🐰'];

interface LobbyProps {
  onJoin: (user: User, roomId: string) => void;
}

export default function Lobby({ onJoin }: LobbyProps) {
  const [nickname, setNickname] = useState('');
  const [roomId, setRoomId] = useState('room-001');
  const [avatar, setAvatar] = useState(AVATARS[Math.floor(Math.random() * AVATARS.length)]);

  const handleJoin = () => {
    if (!nickname.trim()) return;
    const user: User = {
      id: uuidv4(),
      nickname: nickname.trim(),
      avatar,
      coins: 5000,
    };
    onJoin(user, roomId);
  };

  return (
    <div className="lobby">
      <h1>⚔️ 组队PK</h1>
      <p className="lobby-subtitle">HelloTalk 语聊房 · 话题PK · 组队答题</p>

      <div className="lobby-input-group">
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          {AVATARS.map(a => (
            <button
              key={a}
              onClick={() => setAvatar(a)}
              style={{
                fontSize: 28,
                background: a === avatar ? 'rgba(255,255,255,0.15)' : 'transparent',
                border: a === avatar ? '2px solid var(--gold)' : '2px solid transparent',
                borderRadius: 12,
                padding: 6,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {a}
            </button>
          ))}
        </div>

        <input
          className="form-input"
          placeholder="输入昵称"
          value={nickname}
          onChange={e => setNickname(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleJoin()}
          maxLength={16}
        />

        <input
          className="form-input"
          placeholder="房间号"
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        />

        <button className="btn btn-primary btn-lg" onClick={handleJoin} disabled={!nickname.trim()}>
          进入房间
        </button>
      </div>
    </div>
  );
}
