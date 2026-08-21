import React, { useEffect } from 'react';
import WaveframeLogo3D from './WaveframeLogo3D';

export default function StartScreen({ onStartGame }) {
  // Listen for Space or Enter key presses to instantly start the game
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        onStartGame();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStartGame]);

  return (
    <div 
      className="screen-overlay start-screen interactive-start"
      onClick={onStartGame}
      style={{ cursor: 'pointer' }}
    >
      <div className="arcade-badge">ARCADE SPACE SHOOTER</div>
      <h1>FRAMESTEROIDS</h1>
      
      <p className="start-description">
        Destruye asteroides y naves enemigas. ¡Consigue power-ups y sobrevive!
      </p>

      {/* Quick Controls Badges */}
      <div className="quick-controls">
        <span className="control-pill">🕹️ MOVER</span>
        <span className="control-pill">🚀 PROPULSIÓN</span>
        <span className="control-pill">⚡ DISPARAR</span>
      </div>
      
      {/* Big Pulsing Start Button */}
      <button 
        className="arcade-btn big-pulse-btn" 
        onClick={(e) => {
          e.stopPropagation();
          onStartGame();
        }}
      >
        ▶ ¡JUGAR AHORA!
      </button>

      <div className="press-start-hint">
        TOCA O PRESIONA ESPACIO PARA EMPEZAR
      </div>

      <div className="waveframe-credits">
        POR WAVEFRAME STUDIO
      </div>

      {/* 3D Rotating Logo */}
      <WaveframeLogo3D />
    </div>
  );
}
