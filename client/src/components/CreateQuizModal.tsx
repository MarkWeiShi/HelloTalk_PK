import React, { useState } from 'react';
import { socket } from '../socket';

interface CreateQuizModalProps {
  roomId: string;
  onClose: () => void;
}

export default function CreateQuizModal({ roomId, onClose }: CreateQuizModalProps) {
  const [questionCount, setQuestionCount] = useState(10);
  const [allowMidJoin, setAllowMidJoin] = useState(true);

  const handleCreate = () => {
    socket.emit('quiz:create', { roomId, questionCount, allowMidJoin });
    onClose();
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="bottom-sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-handle" />
        <h3 style={{ textAlign: 'center', marginBottom: 16 }}>🧠 发起组队答题PK</h3>

        <div className="create-form">
          <div className="form-group">
            <label className="form-label">📝 题目数量</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[5, 10, 15, 20].map(n => (
                <button
                  key={n}
                  className={`btn btn-sm ${questionCount === n ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setQuestionCount(n)}
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  {n}题
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">⚙️ 设置</label>
            <label style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 14px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)',
              cursor: 'pointer', fontSize: 14,
            }}>
              <input
                type="checkbox"
                checked={allowMidJoin}
                onChange={e => setAllowMidJoin(e.target.checked)}
                style={{ width: 18, height: 18 }}
              />
              允许中途加入
            </label>
          </div>

          <div style={{
            padding: 12, background: 'rgba(255,255,255,0.03)',
            borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--text-secondary)',
          }}>
            <p>📌 规则说明：</p>
            <ul style={{ marginLeft: 16, marginTop: 4, lineHeight: 1.8 }}>
              <li>系统随机分配红蓝两队</li>
              <li>同一题队内多人答对只计1次</li>
              <li>每题15秒作答时间</li>
              <li>送礼物(≥100金币)可换队(限1次)</li>
            </ul>
          </div>

          <button
            className="btn btn-primary btn-lg"
            onClick={handleCreate}
            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
          >
            🚀 发起答题PK
          </button>
        </div>
      </div>
    </div>
  );
}
