import React from 'react';

export default function ControlsInfo() {
  return (
    <div id="desktop-controls">
      <div className="control-group">
        <div className="control-title">NAVEGACIÓN</div>
        <div>
          <span className="key-cap">A</span>
          <span className="key-cap">D</span>
          <span style={{ fontSize: '11px', marginRight: '6px', opacity: 0.6 }}>o</span>
          <span className="key-cap">←</span>
          <span className="key-cap">→</span>
          Rotar
        </div>
        <div style={{ marginTop: '4px' }}>
          <span className="key-cap">W</span>
          <span style={{ fontSize: '11px', marginRight: '6px', opacity: 0.6 }}>o</span>
          <span className="key-cap">↑</span>
          Propulsión
        </div>
      </div>
      <div className="control-group">
        <div className="control-title">SISTEMA DE ARMAS</div>
        <div>
          <span className="key-cap space-bar">ESPACIO</span>
          Disparar Láser
        </div>
      </div>
    </div>
  );
}
