import React, { useState, useRef } from 'react';

export default function MobileControls({ onJoystickMove, onButtonPress, onButtonRelease }) {
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const baseRef = useRef(null);
  const touchIdRef = useRef(null);

  const handleTouchStart = (e) => {
    e.preventDefault();
    if (touchIdRef.current !== null) return; // Single touch lock for joystick

    const touch = e.changedTouches[0];
    touchIdRef.current = touch.identifier;
    updateJoystickPosition(touch);
  };

  const handleTouchMove = (e) => {
    e.preventDefault();
    if (touchIdRef.current === null) return;

    const touch = Array.from(e.touches).find(t => t.identifier === touchIdRef.current);
    if (touch) {
      updateJoystickPosition(touch);
    }
  };

  const handleTouchEnd = (e) => {
    e.preventDefault();
    if (touchIdRef.current === null) return;

    const touchEnded = Array.from(e.changedTouches).some(t => t.identifier === touchIdRef.current);
    if (touchEnded) {
      touchIdRef.current = null;
      setKnobOffset({ x: 0, y: 0 });
      onJoystickMove(0, 0); // reset steering deflection
    }
  };

  const updateJoystickPosition = (touch) => {
    const base = baseRef.current;
    if (!base) return;

    const rect = base.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;

    const dx = touch.clientX - centerX;
    
    // Constrain knob within a horizontal track only
    const maxRadius = 40; // Max horizontal deflection limit
    let targetX = dx;

    if (Math.abs(dx) > maxRadius) {
      targetX = Math.sign(dx) * maxRadius;
    }

    // Lock Y-offset to 0
    setKnobOffset({ x: targetX, y: 0 });
    
    // Send normalized horizontal deflection [-1.0, 1.0] and Y = 0 up to game engine
    onJoystickMove(targetX / maxRadius, 0);
  };

  return (
    <div id="mobile-controls">
      {/* Horizontal-Only Joystick (Left Hand) */}
      <div className="mobile-joystick-side" style={{ paddingLeft: '15px' }}>
        <div 
          className="joystick-base" 
          ref={baseRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div 
            className="joystick-knob" 
            style={{ 
              transform: `translate(${knobOffset.x}px, 0px)` 
            }} 
          />
        </div>
      </div>
      
      {/* Thrust & Fire buttons grouped side-by-side (Right Hand) */}
      <div className="mobile-action-side" style={{ paddingRight: '15px', gap: '15px', display: 'flex' }}>
        {/* Thrust Button */}
        <button 
          className="mobile-btn thrust-btn" 
          onTouchStart={(e) => {
            e.preventDefault();
            onButtonPress('ArrowUp');
          }} 
          onTouchEnd={(e) => {
            e.preventDefault();
            onButtonRelease('ArrowUp');
          }}
          onMouseDown={() => onButtonPress('ArrowUp')}
          onMouseUp={() => onButtonRelease('ArrowUp')}
          onMouseLeave={() => onButtonRelease('ArrowUp')}
        >
          ↑
        </button>
        
        {/* Fire Button */}
        <button 
          className="mobile-btn fire" 
          onTouchStart={(e) => {
            e.preventDefault();
            onButtonPress(' ');
          }} 
          onTouchEnd={(e) => {
            e.preventDefault();
            onButtonRelease(' ');
          }}
          onMouseDown={() => onButtonPress(' ')}
          onMouseUp={() => onButtonRelease(' ')}
          onMouseLeave={() => onButtonRelease(' ')}
        >
          FUEGO
        </button>
      </div>
    </div>
  );
}
