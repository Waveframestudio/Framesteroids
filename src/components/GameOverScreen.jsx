import React, { useState } from 'react';

export default function GameOverScreen({ 
  score, 
  isNewHighScore, 
  qualifiesForLeaderboard, 
  onSaveScore, 
  onRestart 
}) {
  const [initials, setInitials] = useState(['_', '_', '_']);
  const [activeSlot, setActiveSlot] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const handleKeyPress = (letter) => {
    if (submitted) return;
    
    const newInitials = [...initials];
    if (activeSlot < 3) {
      newInitials[activeSlot] = letter;
      setInitials(newInitials);
      setActiveSlot((prev) => Math.min(3, prev + 1));
    }
  };

  const handleBackspace = () => {
    if (submitted) return;
    
    const newInitials = [...initials];
    const prevSlot = Math.max(0, activeSlot - 1);
    newInitials[prevSlot] = '_';
    setInitials(newInitials);
    setActiveSlot(prevSlot);
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    const initialsString = initials.join('');
    if (initialsString.indexOf('_') === -1) {
      onSaveScore(initialsString);
      setSubmitted(true);
    }
  };

  const showInitialsForm = qualifiesForLeaderboard && !submitted;
  const isComplete = initials.indexOf('_') === -1;

  return (
    <div className="screen-overlay game-over-screen">
      <h2>JUEGO TERMINADO</h2>
      <div className="final-score">
        PUNTUACIÓN FINAL: <span>{score}</span>
      </div>
      
      {showInitialsForm ? (
        <div className="new-record-box" style={{ maxWidth: '360px', width: '100%' }}>
          <div className="new-record-title">
            {isNewHighScore ? "★ ¡NUEVO RÉCORD! ★" : "★ ¡CLASIFICADO EN LA TABLA! ★"}
          </div>
          
          {/* Initial Slots Display */}
          <div className="initials-slots" style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '15px',
            margin: '15px 0'
          }}>
            {initials.map((char, index) => (
              <div 
                key={index}
                className={`initials-slot ${index === activeSlot ? 'active' : ''}`}
                style={{
                  width: '45px',
                  height: '45px',
                  border: `2px solid ${index === activeSlot ? '#ff8800' : 'rgba(255, 136, 0, 0.4)'}`,
                  boxShadow: index === activeSlot ? '0 0 10px #ff8800' : 'none',
                  fontSize: '24px',
                  fontWeight: 'bold',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: char === '_' ? 'rgba(255, 136, 0, 0.3)' : '#ff8800',
                  borderRadius: '4px',
                  backgroundColor: '#000'
                }}
              >
                {char}
              </div>
            ))}
          </div>

          {/* Virtual Retro Keyboard Pad */}
          <div className="virtual-keyboard" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '6px',
            margin: '15px 0 20px 0'
          }}>
            {alphabet.map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => handleKeyPress(letter)}
                style={{
                  padding: '6px 0',
                  fontFamily: 'var(--font-family)',
                  fontSize: '12px',
                  backgroundColor: '#111',
                  color: '#ff8800',
                  border: '1px solid rgba(255, 136, 0, 0.5)',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  userSelect: 'none',
                  touchAction: 'manipulation'
                }}
                className="key-btn"
              >
                {letter}
              </button>
            ))}
            <button
              type="button"
              onClick={handleBackspace}
              style={{
                gridColumn: 'span 2',
                padding: '6px 0',
                fontFamily: 'var(--font-family)',
                fontSize: '12px',
                backgroundColor: '#221111',
                color: '#ff3b3b',
                border: '1px solid rgba(255, 59, 59, 0.5)',
                borderRadius: '4px',
                cursor: 'pointer',
                userSelect: 'none',
                touchAction: 'manipulation'
              }}
              className="key-btn delete"
            >
              ⌫
            </button>
          </div>

          <button 
            type="button"
            className="arcade-btn"
            onClick={() => handleSubmit()}
            disabled={!isComplete}
            style={{ 
              width: '100%', 
              padding: '10px 0', 
              fontSize: '15px',
              opacity: isComplete ? 1 : 0.4,
              cursor: isComplete ? 'pointer' : 'not-allowed',
              boxShadow: isComplete ? '0 4px 0 #a50, 0 8px 15px rgba(255, 136, 0, 0.1)' : 'none'
            }}
          >
            GUARDAR PUNTUACIÓN
          </button>
        </div>
      ) : (
        <>
          {isNewHighScore && !showInitialsForm && (
            <div className="high-score-announcement" style={{ marginBottom: '20px' }}>
              ★ NUEVO RÉCORD ★
            </div>
          )}
          <button className="arcade-btn" onClick={onRestart} style={{ marginTop: '10px' }}>
            JUGAR DE NUEVO
          </button>
        </>
      )}
    </div>
  );
}
