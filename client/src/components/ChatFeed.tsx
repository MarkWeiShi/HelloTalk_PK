import React, { useEffect, useRef } from 'react';
import { useApp } from '../store';

export default function ChatFeed() {
  const { state } = useApp();
  const { messages } = state;
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="chat-feed" ref={feedRef}>
      {messages.map(msg => {
        if (msg.isSystem) {
          return (
            <div key={msg.id} className="chat-msg system">
              <span className="chat-avatar">{msg.avatar}</span>
              <span>{msg.text}</span>
            </div>
          );
        }

        const tintClass = msg.team === 'red' ? 'red-tint' : msg.team === 'blue' ? 'blue-tint' : '';
        return (
          <div key={msg.id} className={`chat-msg ${tintClass}`}>
            {msg.team && <div className={`chat-team-dot ${msg.team}`} />}
            <span className="chat-avatar">{msg.avatar}</span>
            <div>
              <div className="chat-name">{msg.nickname}</div>
              <div className="chat-text">{msg.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
