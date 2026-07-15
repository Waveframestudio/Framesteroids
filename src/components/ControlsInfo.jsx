import React from 'react';

export default function ControlsInfo() {
  return (
    <div id="desktop-controls">
      <div className="control-group">
        <div className="control-title">SHIP NAVIGATION</div>
        <div>
          <span className="key-cap">A</span>
          <span className="key-cap">D</span>
          <span style={{ fontSize: '11px', marginRight: '6px', opacity: 0.6 }}>or</span>
          <span className="key-cap">←</span>
          <span className="key-cap">→</span>
          Rotate
        </div>
        <div style={{ marginTop: '4px' }}>
          <span className="key-cap">W</span>
          <span style={{ fontSize: '11px', marginRight: '6px', opacity: 0.6 }}>or</span>
          <span className="key-cap">↑</span>
          Thrust Engine
        </div>
      </div>
      <div className="control-group">
        <div className="control-title">WEAPON SYSTEM</div>
        <div>
          <span className="key-cap space-bar">SPACEBAR</span>
          Fire Laser
        </div>
      </div>
    </div>
  );
}
