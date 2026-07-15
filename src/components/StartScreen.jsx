import React from 'react';

export default function StartScreen({ onStartGame, leaderboard = [] }) {
  return (
    <div className="screen-overlay start-screen">
      <h1>FRAMESTEROIDS</h1>
      <p>
        Navega con tu nave espacial a través de un campo de asteroides. Destrúyelos
        para ganar puntos. ¡Ten cuidado con los OVNIs hostiles y recoge power-ups brillantes!
      </p>
      
      <div className="leaderboard-container">
        <div className="leaderboard-title">SALÓN DE LA FAMA</div>
        <div className="leaderboard-table">
          {leaderboard.length === 0 ? (
            <div style={{ fontSize: '12px', opacity: 0.6, padding: '10px' }}>
              SIN RÉCORDS AÚN
            </div>
          ) : (
            leaderboard.slice(0, 5).map((entry, index) => (
              <div key={index} className="leaderboard-row">
                <span className="leaderboard-rank">{index + 1}°</span>
                <span className="leaderboard-name">{entry.name}</span>
                <span className="leaderboard-score">{entry.score}</span>
              </div>
            ))
          )}
        </div>
      </div>
      
      <button className="arcade-btn" onClick={onStartGame}>
        INICIAR JUEGO
      </button>

      <div className="waveframe-credits" style={{
        marginTop: '25px',
        fontSize: '11px',
        letterSpacing: '2.5px',
        color: 'rgba(255, 136, 0, 0.65)',
        textShadow: 'none',
        textTransform: 'uppercase',
        fontWeight: 'bold'
      }}>
        POR WAVEFRAME STUDIO
      </div>
    </div>
  );
}
