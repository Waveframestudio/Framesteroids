import React, { useState, useEffect } from 'react';
import './App.css';
import GameBoard from './components/GameBoard';
import StartScreen from './components/StartScreen';
import GameOverScreen from './components/GameOverScreen';
import HUD from './components/HUD';
import ControlsInfo from './components/ControlsInfo';

const DEFAULT_LEADERBOARD = [
  { name: "ACE", score: 10000 },
  { name: "PIL", score: 8000 },
  { name: "ROK", score: 5000 },
  { name: "CMD", score: 3000 },
  { name: "NEW", score: 1000 }
];

function App() {
  const [gameState, setGameState] = useState('START'); // 'START', 'FULLSCREEN_PROMPT', 'PLAYING', 'GAMEOVER'
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [leaderboard, setLeaderboard] = useState([]);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [qualifiesForLeaderboard, setQualifiesForLeaderboard] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  
  // Combo and powerup states for HUD sync
  const [comboMultiplier, setComboMultiplier] = useState(1);
  const [powerups, setPowerups] = useState({ shield: 0, triple: 0, rapid: 0 });

  // Load leaderboard from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('asteroids_leaderboard');
    if (saved) {
      try {
        setLeaderboard(JSON.parse(saved));
      } catch (e) {
        setLeaderboard(DEFAULT_LEADERBOARD);
      }
    } else {
      setLeaderboard(DEFAULT_LEADERBOARD);
      localStorage.setItem('asteroids_leaderboard', JSON.stringify(DEFAULT_LEADERBOARD));
    }
  }, []);

  const [isFullscreen, setIsFullscreen] = useState(false);

  // Monitor browser fullscreen change events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.warn(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const startActualGame = () => {
    setScore(0);
    setLives(3);
    setComboMultiplier(1);
    setPowerups({ shield: 0, triple: 0, rapid: 0 });
    setIsNewHighScore(false);
    setQualifiesForLeaderboard(false);
    setGameState('PLAYING');
  };

  // Start the game automatically as soon as fullscreen is entered from the prompt
  useEffect(() => {
    if (isFullscreen && gameState === 'FULLSCREEN_PROMPT') {
      startActualGame();
    }
  }, [isFullscreen, gameState]);

  const handleStartGame = () => {
    if (document.fullscreenElement) {
      startActualGame();
    } else {
      setGameState('FULLSCREEN_PROMPT');
    }
  };

  const handleRequestFullscreenForStart = () => {
    if (document.fullscreenElement) {
      startActualGame();
      return;
    }

    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.warn(`Error attempting to enable fullscreen: ${err.message}`);
        startActualGame();
      });
    } else {
      startActualGame();
    }
  };

  const handleGameOver = (finalScore) => {
    setScore(finalScore);
    
    // Check if qualifies for Top 5 leaderboard
    const currentLeaderboard = leaderboard.length > 0 ? leaderboard : DEFAULT_LEADERBOARD;
    const qualifies = currentLeaderboard.length < 5 || finalScore > currentLeaderboard[currentLeaderboard.length - 1].score;
    const isNewTop = currentLeaderboard.length === 0 || finalScore > currentLeaderboard[0].score;

    setQualifiesForLeaderboard(qualifies);
    setIsNewHighScore(isNewTop);
    setGameState('GAMEOVER');
  };

  const handleSaveScore = (initials) => {
    const newEntry = { name: initials, score: score };
    const updatedList = [...leaderboard, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
      
    setLeaderboard(updatedList);
    localStorage.setItem('asteroids_leaderboard', JSON.stringify(updatedList));
  };

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  return (
    <>
      <header id="game-header">
        <h1>FRAMESTEROIDS</h1>
      </header>

      <div className="arcade-cabinet crt-effect">
        {/* Audio controls */}
        <button 
          className="audio-toggle-btn" 
          onClick={toggleMute} 
          title={isMuted ? "Activar Sonido" : "Silenciar Sonido"}
          aria-label={isMuted ? "Activar sonido" : "Silenciar sonido"}
        >
          {isMuted ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          )}
        </button>

        {/* Fullscreen control */}
        <button 
          className="fullscreen-toggle-btn" 
          onClick={toggleFullscreen} 
          title={isFullscreen ? "Salir de Pantalla Completa" : "Pantalla Completa"}
          aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
        >
          {isFullscreen ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 14h6v6m10-6h-6v6M4 10h6V4m10 6h-6V4" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            </svg>
          )}
        </button>

        {/* HUD Display Overlay */}
        {(gameState === 'PLAYING' || gameState === 'GAMEOVER') && (
          <HUD 
            score={score} 
            lives={lives} 
            comboMultiplier={comboMultiplier}
            powerups={powerups}
          />
        )}

        {/* Core Canvas Board */}
        <GameBoard
          gameState={gameState}
          onScoreChange={setScore}
          onLivesChange={setLives}
          onGameOver={handleGameOver}
          onComboChange={setComboMultiplier}
          onPowerupsChange={setPowerups}
          isMuted={isMuted}
        />

        {/* Screens Overlay */}
        {gameState === 'START' && (
          <StartScreen onStartGame={handleStartGame} leaderboard={leaderboard} />
        )}

        {gameState === 'FULLSCREEN_PROMPT' && (
          <div className="screen-overlay fullscreen-prompt-screen">
            <div className="arcade-badge fullscreen-warning-badge">
              ⚠️ PANTALLA COMPLETA REQUERIDA
            </div>
            <h2 className="fullscreen-prompt-title">ANTES DE EMPEZAR</h2>
            <p className="fullscreen-prompt-text">
              Tocá el botón de pantalla completa para jugar. Ni bien se active, el juego comenzará automáticamente.
            </p>
            <button
              className="arcade-btn big-pulse-btn fullscreen-center-btn"
              onClick={handleRequestFullscreenForStart}
              aria-label="Activar pantalla completa para empezar"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              </svg>
              <span>PANTALLA COMPLETA</span>
            </button>
          </div>
        )}

        {gameState === 'GAMEOVER' && (
          <GameOverScreen
            score={score}
            onGoToMenu={() => setGameState('START')}
            onRestart={handleStartGame}
          />
        )}

        {/* Desktop control layouts */}
        {(gameState === 'START' || gameState === 'PLAYING') && <ControlsInfo />}
      </div>
    </>
  );
}

export default App;
