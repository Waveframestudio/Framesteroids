import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export default function WaveframeLogo3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 140;
    const height = container.clientHeight || 100;

    // 1. Scene & Camera setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 5);

    // 2. Renderer setup with transparent background
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // 3. Lighting setup (Neon / Metallic highlights)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xff8800, 2.5); // Neon Orange tint
    dirLight1.position.set(5, 5, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x00ff88, 2.0); // Neon Cyan/Green tint
    dirLight2.position.set(-5, -5, -5);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xffffff, 1.5, 10);
    pointLight.position.set(0, 0, 3);
    scene.add(pointLight);

    // 4. Load .GLB 3D Model
    let logoMesh = null;
    let animationFrameId = null;

    const loader = new GLTFLoader();
    const modelUrl = './waveframelogo3dmodel.glb';

    loader.load(
      modelUrl,
      (gltf) => {
        logoMesh = gltf.scene;

        // Auto-center and fit model size
        const box = new THREE.Box3().setFromObject(logoMesh);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        logoMesh.position.x -= center.x;
        logoMesh.position.y -= center.y;
        logoMesh.position.z -= center.z;

        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim > 0) {
          const scale = 2.4 / maxDim;
          logoMesh.scale.set(scale, scale, scale);
        }

        scene.add(logoMesh);
      },
      undefined,
      (error) => {
        console.warn('Error loading 3D model:', error);
      }
    );

    // 5. Animation loop (3D rotation)
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (logoMesh) {
        logoMesh.rotation.y += 0.015;
      }
      renderer.render(scene, camera);
    };
    animate();

    // Cleanup on unmount
    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="logo-3d-container"
      style={{
        width: '140px',
        height: '90px',
        margin: '5px auto 0 auto',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none'
      }}
    />
  );
}
