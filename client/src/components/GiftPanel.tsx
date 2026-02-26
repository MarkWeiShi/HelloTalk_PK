import React, { useState } from 'react';
import { useApp } from '../store';
import { socket } from '../socket';
import { TeamColor, Gift } from '../../../shared/types';

interface GiftPanelProps {
  roomId: string;
  onClose: () => void;
}

type GiftTab = 'all' | 'red' | 'blue';

export default function GiftPanel({ roomId, onClose }: GiftPanelProps) {
  const { state } = useApp();
  const { topicPK, myTeam, gifts } = state;
  const [tab, setTab] = useState<GiftTab>(myTeam === 'blue' ? 'blue' : 'red');
  const [selectedGift, setSelectedGift] = useState<Gift | null>(null);
  const [quantity, setQuantity] = useState(1);

  const scoreDiff = topicPK
    ? Math.abs(topicPK.scoreRed - topicPK.scoreBlue)
    : 0;
  const losingTeam = topicPK
    ? topicPK.scoreRed < topicPK.scoreBlue ? 'red' : topicPK.scoreRed > topicPK.scoreBlue ? 'blue' : null
    : null;

  const filteredGifts = tab === 'all'
    ? gifts
    : gifts.filter(g => g.isTeamGift);

  const targetTeam: TeamColor = tab === 'blue' ? 'blue' : 'red';

  const handleSend = () => {
    if (!selectedGift) return;
    socket.emit('pk:send-gift', {
      roomId,
      giftId: selectedGift.id,
      team: targetTeam,
      quantity,
    });
    onClose();
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="bottom-sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-handle" />

        {/* Urgency banner */}
        {topicPK && losingTeam && (
          <div className="gift-urgency-banner" style={{
            background: losingTeam === 'red'
              ? 'linear-gradient(90deg, rgba(244,67,54,0.2), rgba(244,67,54,0.05))'
              : 'linear-gradient(90deg, rgba(33,150,243,0.2), rgba(33,150,243,0.05))',
            borderColor: losingTeam === 'red' ? 'rgba(244,67,54,0.3)' : 'rgba(33,150,243,0.3)',
            color: losingTeam === 'red' ? 'var(--red-team-light)' : 'var(--blue-team-light)',
          }}>
            {losingTeam === 'red' ? '🔴 红方' : '🔵 蓝方'}落后{scoreDiff}分！快助攻逆转！
          </div>
        )}

        {/* Tabs */}
        <div className="gift-tabs">
          <button className={`gift-tab ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>全部礼物</button>
          <button className={`gift-tab ${tab === 'red' ? 'active' : ''}`} onClick={() => setTab('red')}>🔴 阵营礼物</button>
          <button className={`gift-tab ${tab === 'blue' ? 'active' : ''}`} onClick={() => setTab('blue')}>🔵 阵营礼物</button>
        </div>

        {/* Gift Grid */}
        <div className="gift-grid">
          {filteredGifts.map(gift => (
            <button
              key={gift.id}
              className={`gift-item ${selectedGift?.id === gift.id ? 'selected' : ''}`}
              onClick={() => setSelectedGift(gift)}
            >
              <span className="gift-icon">{gift.icon}</span>
              <span className="gift-name">{gift.name}</span>
              <span className="gift-price">💰{gift.price}</span>
              {gift.isTeamGift && gift.teamBonus && (
                <span className={`gift-team-badge ${targetTeam}`}>
                  PK+{gift.teamBonus}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Quantity + Send */}
        <div className="gift-bottom-bar">
          <span className="gift-balance">💰 5,000金币 · <span style={{ color: 'var(--gold)', cursor: 'pointer' }}>充值</span></span>

          <div className="gift-quantity">
            {[1, 5, 10, 99].map(q => (
              <button
                key={q}
                className={`gift-qty-btn ${quantity === q ? 'active' : ''}`}
                onClick={() => setQuantity(q)}
              >
                ×{q}
              </button>
            ))}
          </div>
        </div>

        <button
          className={`btn ${targetTeam === 'red' ? 'btn-red' : 'btn-blue'} btn-lg`}
          onClick={handleSend}
          disabled={!selectedGift}
          style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
        >
          {selectedGift
            ? `送出 ${selectedGift.icon}${selectedGift.name} × ${quantity} 给 ${targetTeam === 'red' ? '🔴红方' : '🔵蓝方'}`
            : '选择礼物'
          }
        </button>
      </div>
    </div>
  );
}
