import React, { useState } from 'react';
import { useApp } from '../store';
import { socket } from '../socket';

interface CreatePKModalProps {
  roomId: string;
  onClose: () => void;
}

const HOT_TOPICS = [
  { topic: '世界杯 C罗 vs 梅西', optionRed: 'C罗是球王', optionBlue: '梅西是球王' },
  { topic: '全职带娃 vs 出去工作', optionRed: '全职带娃更累', optionBlue: '出去工作更累' },
  { topic: '猫派 vs 狗派', optionRed: '猫是最佳宠物', optionBlue: '狗是最佳宠物' },
  { topic: '早起 vs 熬夜', optionRed: '早起效率高', optionBlue: '熬夜灵感多' },
  { topic: '外卖 vs 做饭', optionRed: '外卖更方便', optionBlue: '自己做饭更好' },
  { topic: '城市生活 vs 乡村生活', optionRed: '城市更精彩', optionBlue: '乡村更舒适' },
];

export default function CreatePKModal({ roomId, onClose }: CreatePKModalProps) {
  const [topic, setTopic] = useState('');
  const [optionRed, setOptionRed] = useState('');
  const [optionBlue, setOptionBlue] = useState('');
  const [duration, setDuration] = useState(300); // 5 min

  const handleCreate = () => {
    if (!topic.trim() || !optionRed.trim() || !optionBlue.trim()) return;
    socket.emit('pk:create', {
      roomId,
      topic: topic.trim(),
      optionRed: optionRed.trim(),
      optionBlue: optionBlue.trim(),
      duration,
    });
    onClose();
  };

  const selectHotTopic = (ht: typeof HOT_TOPICS[0]) => {
    setTopic(ht.topic);
    setOptionRed(ht.optionRed);
    setOptionBlue(ht.optionBlue);
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="bottom-sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-handle" />
        <h3 style={{ textAlign: 'center', marginBottom: 16 }}>⚔️ 发起话题PK</h3>

        <div className="create-form">
          <div className="form-group">
            <label className="form-label">🔥 热门话题</label>
            <div className="hot-topic-chips">
              {HOT_TOPICS.map((ht, i) => (
                <button key={i} className="topic-chip" onClick={() => selectHotTopic(ht)}>
                  {ht.topic}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">话题</label>
            <input
              className="form-input"
              placeholder="输入话题，如：猫 vs 狗"
              value={topic}
              onChange={e => setTopic(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">🔴 红方选项</label>
              <input
                className="form-input"
                placeholder="正方观点"
                value={optionRed}
                onChange={e => setOptionRed(e.target.value)}
                style={{ borderColor: 'rgba(244,67,54,0.3)' }}
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">🔵 蓝方选项</label>
              <input
                className="form-input"
                placeholder="反方观点"
                value={optionBlue}
                onChange={e => setOptionBlue(e.target.value)}
                style={{ borderColor: 'rgba(33,150,243,0.3)' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">⏱ 时长</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { label: '5分钟', value: 300 },
                { label: '10分钟', value: 600 },
                { label: '15分钟', value: 900 },
                { label: '30分钟', value: 1800 },
              ].map(opt => (
                <button
                  key={opt.value}
                  className={`btn btn-sm ${duration === opt.value ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setDuration(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            className="btn btn-primary btn-lg"
            onClick={handleCreate}
            disabled={!topic.trim() || !optionRed.trim() || !optionBlue.trim()}
            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
          >
            🚀 发起PK
          </button>
        </div>
      </div>
    </div>
  );
}
