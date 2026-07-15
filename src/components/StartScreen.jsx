import React from 'react';

export default function StartScreen({ onStartGame, leaderboard = [] }) {
  return (
    <div className="screen-overlay start-screen">
      <h1>ASTEROIDS</h1>
      <p>
        Navigate your spaceship through an asteroid field. Destroy asteroids to earn
        points. Watch out for hostile UFOs and pick up glowing power-ups!
      </p>
      
      <div className="leaderboard-container">
        <div className="leaderboard-title">HALL OF FAME</div>
        <div className="leaderboard-table">
          {leaderboard.length === 0 ? (
            <div style={{ fontSize: '12px', opacity: 0.6, padding: '10px' }}>
              NO RECORDS YET
            </div>
          ) : (
            leaderboard.slice(0, 5).map((entry, index) => (
              <div key={index} className="leaderboard-row">
                <span className="leaderboard-rank">{index + 1}ST</span>
                <span className="leaderboard-name">{entry.name}</span>
                <span className="leaderboard-score">{entry.score}</span>
              </div>
            ))
          )}
        </div>
      </div>
      
      <button className="arcade-btn" onClick={onStartGame}>
        START GAME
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
        BY WAVEFRAME STUDIO
      </div>
    </div>
  );
}
