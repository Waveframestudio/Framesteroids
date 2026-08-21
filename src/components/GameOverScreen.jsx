import React, { useEffect } from 'react';

export default function GameOverScreen({ 
  score, 
  onGoToMenu, 
  onRestart 
}) {
  // Allow pressing Space or Enter to quickly return to menu or restart
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        onGoToMenu();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onGoToMenu]);

  return (
    <div className="screen-overlay game-over-screen">
      <h2>JUEGO TERMINADO</h2>
      <div className="final-score">
        PUNTUACIÓN FINAL: <span>{score}</span>
      </div>

      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '12px', 
        marginTop: '20px',
        width: '100%',
        maxWidth: '280px'
      }}>
        <button 
          className="arcade-btn" 
          onClick={onRestart}
          style={{ width: '100%', padding: '12px 0' }}
        >
          🔄 JUGAR DE NUEVO
        </button>

        <button 
          className="arcade-btn" 
          onClick={onGoToMenu}
          style={{ 
            width: '100%', 
            padding: '12px 0',
            borderColor: '#ff8800',
            color: '#ff8800',
            textShadow: '0 0 5px #ff8800'
          }}
        >
          🏠 MENÚ PRINCIPAL
        </button>
      </div>
    </div>
  );
}
