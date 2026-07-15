import React, { useEffect, useRef } from 'react';
import { audio } from '../utils/audio';
import MobileControls from './MobileControls';

export default function GameBoard({
  gameState,
  onScoreChange,
  onLivesChange,
  onGameOver,
  onComboChange,
  onPowerupsChange,
  isMuted,
}) {
  const canvasRef = useRef(null);
  const animationFrameId = useRef(null);
  const keysRef = useRef({});
  const starsRef = useRef([]);
  const frameCountRef = useRef(0);

  // Screen shake refs
  const shakeTimeRef = useRef(0);
  const shakeIntensityRef = useRef(0);

  // Combo refs
  const comboMultiplierRef = useRef(1);
  const comboCountRef = useRef(0);
  const comboTimerRef = useRef(0); // 150 frames = 2.5 seconds

  // Entities refs
  const shipRef = useRef({
    x: 0,
    y: 0,
    radius: 14,
    angle: -Math.PI / 2,
    rotation: 0,
    thrusting: false,
    thrust: { x: 0, y: 0 },
    velocity: { x: 0, y: 0 },
    invulnerable: false,
    invulnerableTime: 0,
    // Power-up durations in frames (60fps)
    shieldTime: 0,
    tripleTime: 0,
    rapidTime: 0,
  });

  const asteroidsRef = useRef([]);
  const bulletsRef = useRef([]);
  const particlesRef = useRef([]);
  const powerUpsRef = useRef([]);
  const floatingTextsRef = useRef([]);
  const ufoRef = useRef(null);

  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const gameOverRef = useRef(false);

  // Joystick state refs
  const joystickDeflectionRef = useRef({ x: 0, y: 0 });
  const joystickActiveRef = useRef(false);

  // Timers for periodic Spawning
  const nextPowerUpSpawnScore = useRef(1200); // Spawn every 1200 points
  const ufoSpawnCooldown = useRef(600); // Spawns initially after 10s (600 frames)

  // Sync mute state with utility
  useEffect(() => {
    audio.setMuted(isMuted);
  }, [isMuted]);

  // Setup game loop, canvas resize and listeners
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
      
      if (shipRef.current.x === 0 && shipRef.current.y === 0) {
        shipRef.current.x = canvas.width / 2;
        shipRef.current.y = canvas.height / 2;
      }

      generateStars(canvas.width, canvas.height);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Keyboard handlers
    const handleKeyDown = (e) => {
      if (gameState === 'PLAYING') {
        keysRef.current[e.key] = true;
        if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'W', 'a', 'A', 'd', 'D'].includes(e.key)) {
          e.preventDefault();
        }
      }
    };

    const handleKeyUp = (e) => {
      if (gameState === 'PLAYING') {
        keysRef.current[e.key] = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Prevent touch scroll on mobile
    const preventDefaultTouch = (e) => {
      if (gameState === 'PLAYING') {
        e.preventDefault();
      }
    };
    document.body.addEventListener('touchmove', preventDefaultTouch, { passive: false });

    // Initialize game states
    if (gameState === 'PLAYING') {
      initGame();
      audio.startBeat();
      animationFrameId.current = requestAnimationFrame(loop);
    } else {
      audio.stopBeat();
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      drawStaticScreen(ctx, canvas);
    }

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      document.body.removeEventListener('touchmove', preventDefaultTouch);
      audio.stopBeat();
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [gameState]);

  // Generate stars distributed into three depth layers for 3D parallax scrolling
  const generateStars = (width, height) => {
    const stars = [];
    const starCount = Math.floor((width * height) / 3600); // Dense starfield
    for (let i = 0; i < starCount; i++) {
      const depthSelector = Math.random();
      let size, depth, speed;
      
      if (depthSelector < 0.5) {
        // Deep background layer (50%)
        size = 0.8;
        depth = 0.25;
        speed = 0.015;
      } else if (depthSelector < 0.85) {
        // Midground layer (35%)
        size = 1.3;
        depth = 0.55;
        speed = 0.035;
      } else {
        // Foreground layer (15%)
        size = 1.8;
        depth = 0.95;
        speed = 0.055;
      }

      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size,
        depth,
        phase: Math.random() * Math.PI * 2,
        speed,
      });
    }
    starsRef.current = stars;
  };

  const initGame = () => {
    const canvas = canvasRef.current;
    scoreRef.current = 0;
    livesRef.current = 3;
    gameOverRef.current = false;
    asteroidsRef.current = [];
    bulletsRef.current = [];
    particlesRef.current = [];
    powerUpsRef.current = [];
    floatingTextsRef.current = [];
    ufoRef.current = null;
    
    comboMultiplierRef.current = 1;
    comboCountRef.current = 0;
    comboTimerRef.current = 0;

    nextPowerUpSpawnScore.current = 1000;
    ufoSpawnCooldown.current = 600; // 10s wait

    onScoreChange(0);
    onLivesChange(3);
    onComboChange(1);
    onPowerupsChange({ shield: 0, triple: 0, rapid: 0 });

    shipRef.current = {
      x: canvas.width / 2,
      y: canvas.height / 2,
      radius: 14,
      angle: -Math.PI / 2,
      rotation: 0,
      thrusting: false,
      thrust: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      invulnerable: true,
      invulnerableTime: 120,
      shieldTime: 0,
      tripleTime: 0,
      rapidTime: 0,
    };

    createAsteroids(4);
  };

  const createAsteroids = (count) => {
    const canvas = canvasRef.current;
    const newAsteroids = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.max(canvas.width, canvas.height) * 0.45;
      
      const ast = createAsteroid(
        canvas.width / 2 + Math.cos(angle) * distance,
        canvas.height / 2 + Math.sin(angle) * distance,
        Math.random() * Math.PI * 2,
        1
      );
      newAsteroids.push(ast);
    }
    asteroidsRef.current = newAsteroids;
  };

  const createAsteroid = (x, y, angle, size) => {
    let radius;
    let points;

    switch (size) {
      case 1:
        radius = 40;
        points = 20;
        break;
      case 2:
        radius = 23;
        points = 50;
        break;
      case 3:
      default:
        radius = 10;
        points = 100;
        break;
    }

    const speed = size === 1 ? 0.8 + Math.random() * 0.8 :
                  size === 2 ? 1.3 + Math.random() * 1.2 :
                  1.8 + Math.random() * 1.6;

    const verticesCount = Math.floor(Math.random() * 8) + 6;
    const shapeOffsets = [];
    for (let i = 0; i < verticesCount; i++) {
      shapeOffsets.push(0.72 + Math.random() * 0.28);
    }

    return {
      x,
      y,
      radius,
      size,
      points,
      vertices: verticesCount,
      shapeOffsets,
      angle,
      speed,
      velocity: {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
      },
      rotation: (Math.random() - 0.5) * 0.06,
    };
  };

  const spawnPowerUp = (x, y) => {
    const types = ['shield', 'triple', 'rapid'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.5 + Math.random() * 0.8;

    powerUpsRef.current.push({
      x,
      y,
      radius: 12,
      type: randomType,
      velocity: {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
      },
      angle: 0,
      rotation: 0.02,
      life: 540, // 9 seconds
    });
  };

  const spawnFloatingText = (x, y, text, color = '#ff8800') => {
    floatingTextsRef.current.push({
      x,
      y,
      text,
      color,
      life: 45, // 0.75s
    });
  };

  const loop = () => {
    if (gameOverRef.current) return;

    frameCountRef.current++;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Handle screen shake logic
    let shakeActive = false;
    if (shakeTimeRef.current > 0) {
      shakeActive = true;
      shakeTimeRef.current--;
      
      const dx = (Math.random() - 0.5) * shakeIntensityRef.current;
      const dy = (Math.random() - 0.5) * shakeIntensityRef.current;
      
      ctx.save();
      ctx.translate(dx, dy);
    }

    // 1. Draw Space background
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Parallax update & draw starfield
    updateAndDrawStarfield(ctx);

    // 2. Physics & Draw Ship
    updateShip();
    drawShip(ctx);

    // 3. Power-ups drift & draw
    updatePowerUps();
    drawPowerUps(ctx);

    // 4. Enemy UFO updates
    updateUFO();
    drawUFO(ctx);

    // 5. Lasers updates
    updateBullets();
    drawBullets(ctx);

    // 6. Asteroids updates
    updateAsteroids();
    drawAsteroids(ctx);

    // 7. Explosion debris & trails
    updateParticles();
    drawParticles(ctx);

    // 8. Floating digits
    updateFloatingTexts();
    drawFloatingTexts(ctx);

    // 9. Collisions
    checkCollisions();

    // 10. Wave check
    checkSpawningRates();

    // 11. Sync beat tempo based on remaining asteroids
    const astCount = asteroidsRef.current.length;
    const beatTempo = 180 + astCount * 170; // faster beat as count decreases
    audio.setTempo(beatTempo);

    if (shakeActive) {
      ctx.restore();
    }

    animationFrameId.current = requestAnimationFrame(loop);
  };

  const drawStaticScreen = (ctx, canvas) => {
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    generateStars(canvas.width, canvas.height);
    
    // Non-moving twinkling stars
    starsRef.current.forEach((star) => {
      ctx.fillStyle = `rgba(255, 255, 255, 0.45)`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const updateAndDrawStarfield = (ctx) => {
    const canvas = canvasRef.current;
    const ship = shipRef.current;

    starsRef.current.forEach((star) => {
      // Parallax scroll: foreground stars move faster, background move slower
      const driftX = -ship.velocity.x * star.depth * 0.45;
      const driftY = -ship.velocity.y * star.depth * 0.45;

      star.x = (star.x + driftX + canvas.width) % canvas.width;
      star.y = (star.y + driftY + canvas.height) % canvas.height;

      // Twinkle alpha
      const alpha = Math.abs(Math.sin(star.phase + frameCountRef.current * star.speed));
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const updateShip = () => {
    const ship = shipRef.current;
    const keys = keysRef.current;

    // Decr powerup frames
    let pChanged = false;
    if (ship.shieldTime > 0) { ship.shieldTime--; pChanged = true; }
    if (ship.tripleTime > 0) { ship.tripleTime--; pChanged = true; }
    if (ship.rapidTime > 0) { ship.rapidTime--; pChanged = true; }

    if (pChanged) {
      onPowerupsChange({
        shield: ship.shieldTime / 60,
        triple: ship.tripleTime / 60,
        rapid: ship.rapidTime / 60,
      });
    }

    // Decr combo timer
    if (comboTimerRef.current > 0) {
      comboTimerRef.current--;
      if (comboTimerRef.current <= 0) {
        comboMultiplierRef.current = 1;
        comboCountRef.current = 0;
        onComboChange(1);
      }
    }

    // Ship rotation
    if (joystickActiveRef.current) {
      // Horizontal steer deflection steering
      ship.rotation = joystickDeflectionRef.current.x * 0.085;
    } else if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
      ship.rotation = -0.085;
    } else if (keys['ArrowRight'] || keys['d'] || keys['D']) {
      ship.rotation = 0.085;
    } else {
      ship.rotation = 0;
    }
    ship.angle += ship.rotation;

    // Ship engine thrust
    if (keys['ArrowUp'] || keys['w'] || keys['W']) {
      ship.thrusting = true;
      ship.thrust.x = Math.cos(ship.angle) * 0.13;
      ship.thrust.y = Math.sin(ship.angle) * 0.13;

      // Spawn glowing trail exhaust particles
      if (frameCountRef.current % 2 === 0) {
        const exhaustAngle = ship.angle + Math.PI + (Math.random() - 0.5) * 0.45;
        const tailX = ship.x - Math.cos(ship.angle) * 12;
        const tailY = ship.y - Math.sin(ship.angle) * 12;
        
        particlesRef.current.push({
          x: tailX,
          y: tailY,
          size: 1.5 + Math.random() * 2.5,
          color: `hsl(${Math.random() * 30 + 15}, 100%, ${50 + Math.random() * 20}%)`, // Yellow-orange glowing exhaust
          speed: 1.2 + Math.random() * 1.8,
          angle: exhaustAngle,
          life: 14 + Math.random() * 12,
          decay: 0.92,
          isDebris: false,
        });
      }
    } else {
      ship.thrusting = false;
      ship.thrust.x = 0;
      ship.thrust.y = 0;
    }

    ship.velocity.x += ship.thrust.x;
    ship.velocity.y += ship.thrust.y;

    // Friction
    ship.velocity.x *= 0.985;
    ship.velocity.y *= 0.985;

    // Apply movement
    ship.x += ship.velocity.x;
    ship.y += ship.velocity.y;

    // Wrapping
    const canvas = canvasRef.current;
    if (ship.x < -ship.radius) ship.x = canvas.width + ship.radius;
    else if (ship.x > canvas.width + ship.radius) ship.x = -ship.radius;

    if (ship.y < -ship.radius) ship.y = canvas.height + ship.radius;
    else if (ship.y > canvas.height + ship.radius) ship.y = -ship.radius;

    // Shooting. Rapid Fire allows holding Space down to fire continuously.
    const isRapid = ship.rapidTime > 0;
    const canShoot = keys[' '] && (
      !keys['_space_locked'] || 
      (isRapid && frameCountRef.current % 10 === 0)
    );

    if (canShoot) {
      keys['_space_locked'] = true;
      fireBullet();
    } else if (!keys[' ']) {
      keys['_space_locked'] = false;
    }

    // Invulnerability
    if (ship.invulnerable) {
      ship.invulnerableTime--;
      if (ship.invulnerableTime <= 0) {
        ship.invulnerable = false;
      }
    }
  };

  const drawShip = (ctx) => {
    const ship = shipRef.current;
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);

    // Glowing invulnerable or regular neon green stroke
    if (ship.invulnerable) {
      ctx.strokeStyle = Date.now() % 200 > 100 ? '#ff8800' : '#f80';
    } else {
      ctx.strokeStyle = '#ff8800';
    }
    
    ctx.shadowBlur = 8;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.lineWidth = 2.5;

    // Vector wireframe ship
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-12, -10);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-12, 10);
    ctx.closePath();
    ctx.stroke();

    // Shield forcefield bubble
    if (ship.shieldTime > 0) {
      ctx.strokeStyle = '#00ffff';
      ctx.shadowColor = '#00ffff';
      ctx.lineWidth = 1.5;
      
      // Rotate the dashed boundary slightly over time
      ctx.save();
      ctx.rotate(frameCountRef.current * 0.015);
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, ship.radius + 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Engine thrust flame
    if (ship.thrusting) {
      ctx.shadowColor = '#f80';
      ctx.strokeStyle = '#f80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9, -4);
      ctx.lineTo(-24, 0);
      ctx.lineTo(-9, 4);
      ctx.stroke();
    }

    ctx.restore();
  };

  const fireBullet = () => {
    const ship = shipRef.current;
    const bullets = bulletsRef.current;

    // Bullet limits (higher in rapid fire mode)
    const maxBullets = ship.rapidTime > 0 ? 8 : 4;
    if (bullets.length >= maxBullets) return;

    // Subtle recoil shake
    shakeTimeRef.current = 6;
    shakeIntensityRef.current = 1.6;

    const bulletSpeed = 8.5;
    const centerLaser = {
      x: ship.x + Math.cos(ship.angle) * 18,
      y: ship.y + Math.sin(ship.angle) * 18,
      velocity: {
        x: Math.cos(ship.angle) * bulletSpeed + ship.velocity.x * 0.35,
        y: Math.sin(ship.angle) * bulletSpeed + ship.velocity.y * 0.35,
      },
      radius: 2.5,
      life: 50,
      isEnemy: false,
    };

    if (ship.tripleTime > 0) {
      // 3 Lasers spread simultaneously
      const spread = 0.22; // ~13 degrees
      const angleLeft = ship.angle - spread;
      const angleRight = ship.angle + spread;

      bullets.push(centerLaser);
      bullets.push({
        x: ship.x + Math.cos(angleLeft) * 18,
        y: ship.y + Math.sin(angleLeft) * 18,
        velocity: {
          x: Math.cos(angleLeft) * bulletSpeed + ship.velocity.x * 0.35,
          y: Math.sin(angleLeft) * bulletSpeed + ship.velocity.y * 0.35,
        },
        radius: 2.5,
        life: 50,
        isEnemy: false,
      });
      bullets.push({
        x: ship.x + Math.cos(angleRight) * 18,
        y: ship.y + Math.sin(angleRight) * 18,
        velocity: {
          x: Math.cos(angleRight) * bulletSpeed + ship.velocity.x * 0.35,
          y: Math.sin(angleRight) * bulletSpeed + ship.velocity.y * 0.35,
        },
        radius: 2.5,
        life: 50,
        isEnemy: false,
      });
    } else {
      // Standard single laser
      bullets.push(centerLaser);
    }

    audio.playLaser();
  };

  const updateBullets = () => {
    const bullets = bulletsRef.current;
    const canvas = canvasRef.current;

    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.velocity.x;
      b.y += b.velocity.y;
      b.life--;

      // Wrap bullets
      if (b.x < 0) b.x = canvas.width;
      else if (b.x > canvas.width) b.x = 0;

      if (b.y < 0) b.y = canvas.height;
      else if (b.y > canvas.height) b.y = 0;

      if (b.life <= 0) {
        bullets.splice(i, 1);
      }
    }
  };

  const drawBullets = (ctx) => {
    const bullets = bulletsRef.current;
    ctx.save();
    ctx.shadowBlur = 8;
    bullets.forEach((b) => {
      ctx.fillStyle = b.isEnemy ? '#ff003c' : '#ff8800';
      ctx.shadowColor = ctx.fillStyle;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  };

  const updateAsteroids = () => {
    const asteroids = asteroidsRef.current;
    const canvas = canvasRef.current;

    asteroids.forEach((ast) => {
      ast.x += ast.velocity.x;
      ast.y += ast.velocity.y;
      ast.angle += ast.rotation;

      // Wrap
      if (ast.x < -ast.radius) ast.x = canvas.width + ast.radius;
      else if (ast.x > canvas.width + ast.radius) ast.x = -ast.radius;

      if (ast.y < -ast.radius) ast.y = canvas.height + ast.radius;
      else if (ast.y > canvas.height + ast.radius) ast.y = -ast.radius;
    });
  };

  const drawAsteroids = (ctx) => {
    const asteroids = asteroidsRef.current;
    ctx.save();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.2;
    ctx.shadowBlur = 5;
    ctx.shadowColor = '#fff';

    asteroids.forEach((ast) => {
      ctx.save();
      ctx.translate(ast.x, ast.y);
      ctx.rotate(ast.angle);
      ctx.beginPath();

      for (let i = 0; i < ast.vertices; i++) {
        const angle = (i / ast.vertices) * Math.PI * 2;
        const offset = ast.radius * ast.shapeOffsets[i];
        const x = Math.cos(angle) * offset;
        const y = Math.sin(angle) * offset;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  };

  const updatePowerUps = () => {
    const powerUps = powerUpsRef.current;
    const canvas = canvasRef.current;

    for (let i = powerUps.length - 1; i >= 0; i--) {
      const p = powerUps[i];
      p.x += p.velocity.x;
      p.y += p.velocity.y;
      p.angle += p.rotation;
      p.life--;

      // Boundary wrap
      if (p.x < -p.radius) p.x = canvas.width + p.radius;
      else if (p.x > canvas.width + p.radius) p.x = -p.radius;
      if (p.y < -p.radius) p.y = canvas.height + p.radius;
      else if (p.y > canvas.height + p.radius) p.y = -p.radius;

      if (p.life <= 0) {
        powerUps.splice(i, 1);
      }
    }
  };

  const drawPowerUps = (ctx) => {
    const powerUps = powerUpsRef.current;
    ctx.save();
    ctx.lineWidth = 2;
    ctx.shadowBlur = 10;

    powerUps.forEach((p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);

      // Determine glowing color depending on type
      let neonColor = '#fff';
      let initials = 'P';
      if (p.type === 'shield') { neonColor = '#00ffff'; initials = 'S'; }
      else if (p.type === 'triple') { neonColor = '#d400ff'; initials = 'T'; }
      else if (p.type === 'rapid') { neonColor = '#ffea00'; initials = 'R'; }

      ctx.strokeStyle = neonColor;
      ctx.shadowColor = neonColor;

      // Draw vector hexagon container
      ctx.beginPath();
      for (let side = 0; side < 6; side++) {
        const ang = (side / 6) * Math.PI * 2;
        const x = Math.cos(ang) * p.radius;
        const y = Math.sin(ang) * p.radius;
        if (side === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();

      // Pulsing label letter
      const textScale = 0.8 + Math.abs(Math.sin(frameCountRef.current * 0.1)) * 0.2;
      ctx.font = `bold ${Math.floor(10 * textScale)}px 'Orbitron'`;
      ctx.fillStyle = neonColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, 0, 0);

      ctx.restore();
    });
    ctx.restore();
  };

  const updateUFO = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ufo = ufoRef.current;
    if (ufo) {
      ufo.x += ufo.velocity.x;
      ufo.y += ufo.velocity.y;

      // Zig-zag movement
      ufo.changeDirectionTimer--;
      if (ufo.changeDirectionTimer <= 0) {
        ufo.velocity.y = (Math.random() - 0.5) * 2.2;
        ufo.changeDirectionTimer = 60 + Math.random() * 60;
      }

      // Constrain vertical bounds
      if (ufo.y < 30 || ufo.y > canvas.height - 30) {
        ufo.velocity.y *= -1;
      }

      // Shooting AI
      ufo.shootCooldown--;
      if (ufo.shootCooldown <= 0) {
        fireUFOLaser(ufo);
        ufo.shootCooldown = 90 + Math.random() * 70; // rate of fire
      }

      // Despawn if exiting far offscreen
      const isOffLeft = ufo.velocity.x < 0 && ufo.x < -40;
      const isOffRight = ufo.velocity.x > 0 && ufo.x > canvas.width + 40;
      if (isOffLeft || isOffRight) {
        ufoRef.current = null;
      }
    } else {
      // Spawn UFO periodically
      ufoSpawnCooldown.current--;
      if (ufoSpawnCooldown.current <= 0 && scoreRef.current >= 400) {
        const left = Math.random() < 0.5;
        ufoRef.current = {
          x: left ? -25 : canvas.width + 25,
          y: Math.random() * (canvas.height * 0.6) + canvas.height * 0.2,
          velocity: {
            x: left ? 2.2 : -2.2,
            y: (Math.random() - 0.5) * 1.5,
          },
          radius: 14,
          points: 400,
          shootCooldown: 80 + Math.random() * 40,
          changeDirectionTimer: 50,
        };
        ufoSpawnCooldown.current = 1100 + Math.random() * 600; // time before next spawn
      }
    }
  };

  const fireUFOLaser = (ufo) => {
    const ship = shipRef.current;
    const bullets = bulletsRef.current;

    // Calculate angle towards the player with a tiny error factor (imperfect aim)
    const angle = Math.atan2(ship.y - ufo.y, ship.x - ufo.x) + (Math.random() - 0.5) * 0.2;
    const speed = 4.8;

    bullets.push({
      x: ufo.x + Math.cos(angle) * 18,
      y: ufo.y + Math.sin(angle) * 18,
      velocity: {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
      },
      radius: 2.5,
      life: 120, // persist longer
      isEnemy: true,
    });

    audio.playUFOLaser();
  };

  const drawUFO = (ctx) => {
    const ufo = ufoRef.current;
    if (!ufo) return;

    ctx.save();
    ctx.translate(ufo.x, ufo.y);
    ctx.strokeStyle = '#ff003c'; // Neon red
    ctx.shadowColor = '#ff003c';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.5;

    // Retro vector saucer shape
    ctx.beginPath();
    ctx.arc(0, -3, 6, Math.PI, 0); // saucer top bubble dome
    ctx.lineTo(15, -3);
    ctx.lineTo(7, 3);
    ctx.lineTo(-7, 3);
    ctx.lineTo(-15, -3);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-15, -3);
    ctx.lineTo(15, -3);
    ctx.stroke();

    ctx.restore();
  };

  const createExplosionParticles = (x, y, radius, color = null) => {
    const count = 14 + Math.floor(Math.random() * 10);
    const particles = particlesRef.current;
    
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x + (Math.random() * 16 - 8),
        y: y + (Math.random() * 16 - 8),
        size: 1.2 + Math.random() * 2.8,
        color: color || `hsl(${Math.random() * 45 + 20}, 100%, 55%)`,
        speed: 1.5 + Math.random() * 3.5 * (radius / 25),
        angle: Math.random() * Math.PI * 2,
        life: 25 + Math.random() * 30,
        decay: 0.94 + Math.random() * 0.04,
        isDebris: false,
      });
    }

    // Spawn outline shard debris (geometric vector rock pieces)
    const shardCount = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < shardCount; i++) {
      particles.push({
        x,
        y,
        size: 4 + Math.random() * 5,
        color: color || '#fff',
        speed: 0.8 + Math.random() * 2.2 * (radius / 30),
        angle: Math.random() * Math.PI * 2,
        rotation: (Math.random() - 0.5) * 0.12,
        life: 40 + Math.random() * 30,
        decay: 0.96,
        isDebris: true,
      });
    }

    audio.playExplosion();
  };

  const updateParticles = () => {
    const particles = particlesRef.current;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += Math.cos(p.angle) * p.speed;
      p.y += Math.sin(p.angle) * p.speed;
      p.life--;
      p.speed *= p.decay;

      if (p.isDebris) {
        p.angle += p.rotation;
      }

      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }
  };

  const drawParticles = (ctx) => {
    const particles = particlesRef.current;
    ctx.save();
    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life / 25);
      
      if (p.isDebris) {
        // Wireframe shard
        ctx.strokeStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 4;
        ctx.lineWidth = 1.5;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.beginPath();
        ctx.moveTo(p.size, 0);
        ctx.lineTo(-p.size / 2, -p.size * 0.8);
        ctx.lineTo(-p.size / 2, p.size * 0.8);
        ctx.closePath();
        ctx.stroke();
      } else {
        // Dot particle
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
    ctx.restore();
  };

  const updateFloatingTexts = () => {
    const list = floatingTextsRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const t = list[i];
      t.y -= 0.6; // rise up
      t.life--;
      if (t.life <= 0) {
        list.splice(i, 1);
      }
    }
  };

  const drawFloatingTexts = (ctx) => {
    const list = floatingTextsRef.current;
    ctx.save();
    ctx.textAlign = 'center';
    list.forEach((t) => {
      ctx.globalAlpha = Math.min(1, t.life / 20);
      ctx.fillStyle = t.color;
      ctx.font = "bold 12px 'Orbitron'";
      ctx.fillText(t.text, t.x, t.y);
    });
    ctx.restore();
  };

  const checkCollisions = () => {
    const asteroids = asteroidsRef.current;
    const bullets = bulletsRef.current;
    const powerUps = powerUpsRef.current;
    const ship = shipRef.current;
    const ufo = ufoRef.current;

    // 1. Bullets vs Asteroids
    for (let i = asteroids.length - 1; i >= 0; i--) {
      const ast = asteroids[i];
      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j];
        if (b.isEnemy) continue; // Enemy bullets don't hit asteroids
        
        const dx = ast.x - b.x;
        const dy = ast.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < ast.radius + b.radius) {
          // Explode
          createExplosionParticles(ast.x, ast.y, ast.radius);

          // Update combo multipliers
          if (comboTimerRef.current > 0) {
            comboCountRef.current++;
            comboMultiplierRef.current = Math.min(5, Math.floor(comboCountRef.current / 2) + 1);
          } else {
            comboCountRef.current = 1;
            comboMultiplierRef.current = 1;
          }
          comboTimerRef.current = 150; // reset 2.5 seconds
          onComboChange(comboMultiplierRef.current);

          // Scoring logic
          const basePoints = ast.points;
          const multipliedPoints = basePoints * comboMultiplierRef.current;
          scoreRef.current += multipliedPoints;
          onScoreChange(scoreRef.current);

          // Floating score text
          spawnFloatingText(ast.x, ast.y, `+${multipliedPoints}`, comboMultiplierRef.current > 1 ? '#ffea00' : '#fff');

          // Chance to spawn powerup on Large asteroid split (12%)
          if (ast.size === 1 && Math.random() < 0.12) {
            spawnPowerUp(ast.x, ast.y);
          }

          // Split Asteroids if size 1 or 2
          if (ast.size < 3) {
            const nextSize = ast.size + 1;
            const splitAngle1 = Math.random() * Math.PI * 2;
            const splitAngle2 = splitAngle1 + Math.PI + (Math.random() - 0.5) * 0.8;
            
            asteroids.push(createAsteroid(ast.x, ast.y, splitAngle1, nextSize));
            asteroids.push(createAsteroid(ast.x, ast.y, splitAngle2, nextSize));
          }

          asteroids.splice(i, 1);
          bullets.splice(j, 1);
          break;
        }
      }
    }

    // 2. Bullets vs Enemy UFO
    if (ufo) {
      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j];
        if (b.isEnemy) continue;

        const dx = ufo.x - b.x;
        const dy = ufo.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < ufo.radius + b.radius) {
          // UFO Hit!
          createExplosionParticles(ufo.x, ufo.y, ufo.radius * 1.5, '#ff003c');
          
          const scoreGained = ufo.points * comboMultiplierRef.current;
          scoreRef.current += scoreGained;
          onScoreChange(scoreRef.current);
          spawnFloatingText(ufo.x, ufo.y, `+${scoreGained}`, '#ffea00');
          
          // Chance to drop power-up (30%)
          if (Math.random() < 0.3) {
            spawnPowerUp(ufo.x, ufo.y);
          }

          bullets.splice(j, 1);
          ufoRef.current = null;
          break;
        }
      }
    }

    // 3. Player Bullets vs Enemy Lasers (Neutralization)
    for (let j = bullets.length - 1; j >= 0; j--) {
      const b1 = bullets[j];
      if (b1.isEnemy) continue;

      for (let k = bullets.length - 1; k >= 0; k--) {
        const b2 = bullets[k];
        if (!b2.isEnemy) continue;

        const dx = b1.x - b2.x;
        const dy = b1.y - b2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < b1.radius + b2.radius) {
          // Neutralize both lasers
          createExplosionParticles((b1.x + b2.x) / 2, (b1.y + b2.y) / 2, 4, '#ffea00');
          bullets.splice(Math.max(j, k), 1);
          bullets.splice(Math.min(j, k), 1);
          break;
        }
      }
    }

    // 4. Ship vs PowerUps (Collect)
    for (let i = powerUps.length - 1; i >= 0; i--) {
      const p = powerUps[i];
      const dx = ship.x - p.x;
      const dy = ship.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < ship.radius + p.radius) {
        // Collect!
        audio.playPowerUp();
        
        let label = 'SHIELD';
        if (p.type === 'shield') {
          ship.shieldTime = 12 * 60; // 12 seconds
          label = 'SHIELD BOOST';
        } else if (p.type === 'triple') {
          ship.tripleTime = 8 * 60; // 8 seconds
          label = 'TRIPLE SHOT';
        } else if (p.type === 'rapid') {
          ship.rapidTime = 8 * 60; // 8 seconds
          label = 'RAPID FIRE';
        }

        spawnFloatingText(p.x, p.y, label, '#00ffff');
        powerUps.splice(i, 1);
      }
    }

    // 5. Hostile hits vs Ship
    if (!ship.invulnerable && !gameOverRef.current) {
      // 5.1 Ship vs Asteroids
      for (let i = 0; i < asteroids.length; i++) {
        const ast = asteroids[i];
        const dx = ship.x - ast.x;
        const dy = ship.y - ast.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < ship.radius + ast.radius) {
          handleShipHit();
          break;
        }
      }

      // 5.2 Ship vs UFO
      if (ufo && !gameOverRef.current) {
        const dx = ship.x - ufo.x;
        const dy = ship.y - ufo.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < ship.radius + ufo.radius) {
          createExplosionParticles(ufo.x, ufo.y, ufo.radius, '#ff003c');
          ufoRef.current = null;
          handleShipHit();
        }
      }

      // 5.3 Ship vs Enemy Bullets
      if (!gameOverRef.current) {
        for (let j = bullets.length - 1; j >= 0; j--) {
          const b = bullets[j];
          if (!b.isEnemy) continue;

          const dx = ship.x - b.x;
          const dy = ship.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < ship.radius + b.radius) {
            bullets.splice(j, 1);
            handleShipHit();
            break;
          }
        }
      }
    }
  };

  const handleShipHit = () => {
    const ship = shipRef.current;
    
    // Reset combo multipliers on hit
    comboMultiplierRef.current = 1;
    comboCountRef.current = 0;
    comboTimerRef.current = 0;
    onComboChange(1);

    if (ship.shieldTime > 0) {
      // Consume shield instead of life
      ship.shieldTime = 0;
      createExplosionParticles(ship.x, ship.y, ship.radius * 1.5, '#00ffff');
      audio.playExplosion();
      
      // Light shake and short invulnerable frames
      shakeTimeRef.current = 15;
      shakeIntensityRef.current = 3.5;
      ship.invulnerable = true;
      ship.invulnerableTime = 60; // 1 second
      
      onPowerupsChange({
        shield: 0,
        triple: ship.tripleTime / 60,
        rapid: ship.rapidTime / 60,
      });
      spawnFloatingText(ship.x, ship.y, "SHIELD ABSORB", '#00ffff');
    } else {
      // Explode ship & decrement lives
      createExplosionParticles(ship.x, ship.y, ship.radius * 2, '#ff8800');
      
      livesRef.current--;
      onLivesChange(livesRef.current);

      shakeTimeRef.current = 32;
      shakeIntensityRef.current = 8.0;

      if (livesRef.current <= 0) {
        gameOverRef.current = true;
        audio.stopBeat();
        onGameOver(scoreRef.current);
      } else {
        respawnShip();
      }
    }
  };

  const respawnShip = () => {
    const canvas = canvasRef.current;
    shipRef.current = {
      x: canvas.width / 2,
      y: canvas.height / 2,
      radius: 14,
      angle: -Math.PI / 2,
      rotation: 0,
      thrusting: false,
      thrust: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      invulnerable: true,
      invulnerableTime: 120, // 2s
      shieldTime: 0,
      tripleTime: 0,
      rapidTime: 0,
    };
  };

  const checkSpawningRates = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const asteroids = asteroidsRef.current;

    // Spawn new asteroids if rock count is low
    if (asteroids.length <= 3 && Math.random() < 0.01) {
      const side = Math.floor(Math.random() * 4);
      let x, y;

      switch (side) {
        case 0:
          x = Math.random() * canvas.width;
          y = -45;
          break;
        case 1:
          x = canvas.width + 45;
          y = Math.random() * canvas.height;
          break;
        case 2:
          x = Math.random() * canvas.width;
          y = canvas.height + 45;
          break;
        case 3:
        default:
          x = -45;
          y = Math.random() * canvas.height;
          break;
      }

      const angle = Math.atan2(canvas.height / 2 - y, canvas.width / 2 - x) + (Math.random() - 0.5) * 0.55;
      asteroids.push(createAsteroid(x, y, angle, 1));
    }

    // Periodic Score-based Power-up spawning (independent drop from splitting)
    if (scoreRef.current >= nextPowerUpSpawnScore.current) {
      nextPowerUpSpawnScore.current += 1500; // next spawn bracket
      // spawn in random coordinate
      const x = 50 + Math.random() * (canvas.width - 100);
      const y = 50 + Math.random() * (canvas.height - 100);
      spawnPowerUp(x, y);
    }
  };

  const handleMobileButtonPress = (key) => {
    keysRef.current[key] = true;
  };

  const handleMobileButtonRelease = (key) => {
    keysRef.current[key] = false;
  };

  const handleJoystickMove = (x, y) => {
    joystickDeflectionRef.current = { x, y };
    joystickActiveRef.current = (x !== 0 || y !== 0);
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <canvas ref={canvasRef} />
      {gameState === 'PLAYING' && (
        <MobileControls 
          onJoystickMove={handleJoystickMove}
          onButtonPress={handleMobileButtonPress} 
          onButtonRelease={handleMobileButtonRelease} 
        />
      )}
    </div>
  );
}
