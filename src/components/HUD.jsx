import React from 'react';

export default function HUD({ score, lives, comboMultiplier, powerups }) {
  const livesArray = Array.from({ length: Math.max(0, lives) }, (_, i) => i);
  
  // Power-up configuration for maximum duration tracking
  const maxDurations = {
    shield: 12.0, // 12 seconds max
    triple: 8.0,  // 8 seconds max
    rapid: 8.0,   // 8 seconds max
  };

  return (
    <>
      <div className="hud-bar">
        <div className="hud-item score-display">
          <div className="score-area">
            <div>PUNTAJE: {score}</div>
            {comboMultiplier > 1 && (
              <span className="combo-badge">
                COMBO x{comboMultiplier}
              </span>
            )}
          </div>
        </div>
        
        <div className="hud-item lives-display">
          <div className="lives-container">
            <span>VIDAS:</span>
            {livesArray.map((index) => (
              <svg key={index} className="life-icon" viewBox="0 0 30 30">
                <polygon points="20,15 5,5 10,15 5,25" />
              </svg>
            ))}
          </div>
        </div>
      </div>

      {/* Floating active powerup indicators */}
      <div className="powerup-indicators">
        {powerups.shield > 0 && (
          <div className="powerup-timer-bar">
            <span className="timer-label shield">ESCUDO: {powerups.shield.toFixed(1)}s</span>
            <div className="bar-track" style={{ color: '#00ffff' }}>
              <div 
                className="bar-fill" 
                style={{ width: `${(powerups.shield / maxDurations.shield) * 100}%` }} 
              />
            </div>
          </div>
        )}
        
        {powerups.triple > 0 && (
          <div className="powerup-timer-bar">
            <span className="timer-label triple">TRIPLE: {powerups.triple.toFixed(1)}s</span>
            <div className="bar-track" style={{ color: '#d400ff' }}>
              <div 
                className="bar-fill" 
                style={{ width: `${(powerups.triple / maxDurations.triple) * 100}%` }} 
              />
            </div>
          </div>
        )}
        
        {powerups.rapid > 0 && (
          <div className="powerup-timer-bar">
            <span className="timer-label rapid">RÁPIDO: {powerups.rapid.toFixed(1)}s</span>
            <div className="bar-track" style={{ color: '#ffea00' }}>
              <div 
                className="bar-fill" 
                style={{ width: `${(powerups.rapid / maxDurations.rapid) * 100}%` }} 
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
