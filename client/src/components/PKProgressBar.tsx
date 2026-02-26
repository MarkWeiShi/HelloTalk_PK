import React, { useEffect, useMemo } from 'react';
import { useApp } from '../store';

export default function PKProgressBar() {
  const { state } = useApp();
  const { topicPK } = state;

  const [timeLeft, setTimeLeft] = React.useState(0);

  useEffect(() => {
    if (!topicPK || topicPK.status !== 'active') return;
    const update = () => {
      const remaining = Math.max(0, topicPK.endTime - Date.now());
      setTimeLeft(Math.ceil(remaining / 1000));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [topicPK]);

  if (!topicPK || topicPK.status !== 'active') return null;

  const total = topicPK.scoreRed + topicPK.scoreBlue;
  const redPercent = total === 0 ? 50 : Math.max(5, Math.min(95, (topicPK.scoreRed / total) * 100));
  const bluePercent = 100 - redPercent;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isUrgent = timeLeft <= 60;

  return (
    <div className="pk-progress-container">
      <div className="pk-topic">{topicPK.topic}</div>
      <div className="pk-bar-wrapper">
        <div className="pk-team-label red">
          🔴 红方
          <span className="pk-team-score">{topicPK.scoreRed}</span>
        </div>

        <div className="pk-bar-track">
          <div className="pk-bar-fill-red" style={{ width: `${redPercent}%` }} />
          <div className="pk-bar-fill-blue" style={{ width: `${bluePercent}%` }} />
          <div className="pk-bar-vs">VS</div>
        </div>

        <div className="pk-team-label blue">
          🔵 蓝方
          <span className="pk-team-score">{topicPK.scoreBlue}</span>
        </div>
      </div>
      <div className={`pk-timer ${isUrgent ? 'urgent' : ''}`}>
        {isUrgent ? '⚡ ' : '⏱ '}{timeStr}
        {isUrgent && ' 最后冲刺！'}
      </div>
    </div>
  );
}
