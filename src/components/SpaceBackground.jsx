import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createEarthTextures() {
  const width = 1024;
  const height = 512;

  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = width;
  dayCanvas.height = height;
  const ctx = dayCanvas.getContext('2d');

  const nightCanvas = document.createElement('canvas');
  nightCanvas.width = width;
  nightCanvas.height = height;
  const nctx = nightCanvas.getContext('2d');

  // Deep cosmic ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#091b3a');
  oceanGrad.addColorStop(0.5, '#07132c');
  oceanGrad.addColorStop(1, '#081834');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  nctx.fillStyle = '#000000';
  nctx.fillRect(0, 0, width, height);

  // Subtle lat/lon telemetry grid lines on ocean
  ctx.strokeStyle = 'rgba(0, 245, 212, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Stylized yet recognizable continents in equirectangular projection (lon -180..180, lat 90..-90)
  const toXY = (lon, lat) => [((lon + 180) / 360) * width, ((90 - lat) / 180) * height];

  const continents = [
    // North America
    [[-165, 65], [-140, 69], [-115, 68], [-90, 62], [-75, 50], [-66, 45], [-80, 26], [-90, 21], [-104, 20], [-118, 33], [-125, 49], [-150, 60]],
    // South America
    [[-80, 10], [-62, 11], [-50, 1], [-35, -6], [-40, -22], [-55, -35], [-68, -54], [-74, -45], [-71, -18], [-81, -5]],
    // Europe
    [[-9, 37], [-9, 43], [-2, 48], [6, 54], [12, 58], [22, 68], [38, 67], [42, 54], [30, 46], [24, 38], [14, 40], [3, 43]],
    // Africa
    [[-16, 15], [-6, 35], [10, 37], [32, 31], [43, 12], [50, 10], [40, -10], [34, -25], [20, -35], [13, -18], [9, 4], [-8, 5]],
    // Asia & India
    [[35, 36], [42, 42], [58, 45], [75, 55], [105, 68], [140, 66], [170, 65], [160, 54], [140, 42], [130, 35], [120, 24], [108, 12], [98, 16], [89, 22], [78, 8], [72, 20], [64, 25], [50, 28], [40, 20]],
    // Japan
    [[130, 31], [136, 35], [141, 41], [145, 44], [140, 38], [133, 33]],
    // Indonesia / SE Asia islands
    [[96, 5], [105, -6], [116, -8], [128, -4], [118, 2], [104, 1]],
    // Australia
    [[114, -22], [130, -12], [142, -11], [153, -27], [148, -38], [136, -35], [122, -34], [115, -30]],
    // Greenland
    [[-52, 60], [-42, 78], [-22, 81], [-28, 68], [-44, 60]]
  ];

  // Draw continents with glowing coastal cyan edge & textured deep emerald/indigo landmass
  continents.forEach((poly) => {
    ctx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const [x, y] = toXY(lon, lat);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();

    const landGrad = ctx.createLinearGradient(0, 0, width, height);
    landGrad.addColorStop(0, '#102d44');
    landGrad.addColorStop(0.5, '#133a4c');
    landGrad.addColorStop(1, '#182b4d');
    ctx.fillStyle = landGrad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(0, 245, 212, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Major real-world city light clusters (golden-amber & cyan nodes on night map)
  const cityHubs = [
    [77.6, 13.0], [72.9, 19.1], [77.2, 28.6], [80.3, 13.1], [88.4, 22.6], // India
    [139.7, 35.7], [135.5, 34.7], [121.5, 31.2], [114.2, 22.3], [127.0, 37.6], // East Asia
    [103.8, 1.35], [100.5, 13.7], [106.8, -6.2], [105.8, 21.0], // SE Asia
    [55.3, 25.2], [51.5, 25.3], [46.7, 24.7], // Middle East
    [2.35, 48.8], [-0.1, 51.5], [13.4, 52.5], [8.5, 47.4], [12.5, 41.9], [-3.7, 40.4], // Europe
    [-74.0, 40.7], [-87.6, 41.9], [-122.4, 37.8], [-118.2, 34.0], [-79.4, 43.7], [-99.1, 19.4], // N. America
    [-46.6, -23.5], [-58.4, -34.6], [-70.6, -33.4], // S. America
    [31.2, 30.0], [28.0, -26.2], [3.4, 6.5], // Africa
    [151.2, -33.9], [144.9, -37.8] // Australia
  ];

  cityHubs.forEach(([lon, lat]) => {
    const [cx, cy] = toXY(lon, lat);
    // Cluster of city lights around each hub
    for (let i = 0; i < 18; i++) {
      const ox = cx + (Math.sin(i * 4.7 + lon) * 14);
      const oy = cy + (Math.cos(i * 3.3 + lat) * 9);
      const radius = i === 0 ? 5.5 : 2.2;
      const glow = nctx.createRadialGradient(ox, oy, 0, ox, oy, radius * 2.5);
      glow.addColorStop(0, i % 4 === 0 ? 'rgba(0, 245, 212, 0.95)' : 'rgba(255, 180, 70, 0.95)');
      glow.addColorStop(0.4, 'rgba(255, 130, 30, 0.55)');
      glow.addColorStop(1, 'rgba(255, 100, 0, 0)');
      nctx.fillStyle = glow;
      nctx.beginPath();
      nctx.arc(ox, oy, radius * 2.5, 0, Math.PI * 2);
      nctx.fill();
    }
  });

  // Cloud layer canvas
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 512;
  cloudCanvas.height = 256;
  const cctx = cloudCanvas.getContext('2d');
  cctx.clearRect(0, 0, 512, 256);
  for (let i = 0; i < 140; i++) {
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 512;
    const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * 256;
    const w = 24 + (i % 5) * 14;
    const h = 6 + (i % 3) * 4;
    const g = cctx.createRadialGradient(x, y, 0, x, y, w);
    g.addColorStop(0, 'rgba(220, 248, 255, 0.22)');
    g.addColorStop(1, 'rgba(220, 248, 255, 0)');
    cctx.fillStyle = g;
    cctx.beginPath();
    cctx.ellipse(x, y, w, h, 0.18, 0, Math.PI * 2);
    cctx.fill();
  }

  const dayTex = new THREE.CanvasTexture(dayCanvas);
  dayTex.colorSpace = THREE.SRGBColorSpace;
  const nightTex = new THREE.CanvasTexture(nightCanvas);
  nightTex.colorSpace = THREE.SRGBColorSpace;
  const cloudTex = new THREE.CanvasTexture(cloudCanvas);

  return { dayTex, nightTex, cloudTex };
}

function AtmosphereShaderMesh() {
  const shaderArgs = useMemo(
    () => ({
      uniforms: {
        uColorInner: { value: new THREE.Color('#00F5D4') },
        uColorOuter: { value: new THREE.Color('#7B2CBF') }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorInner;
        uniform vec3 uColorOuter;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), 2.8);
          vec3 col = mix(uColorInner, uColorOuter, fresnel);
          gl_FragColor = vec4(col, fresnel * 0.72);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false
    }),
    []
  );

  return (
    <mesh scale={[1.15, 1.15, 1.15]}>
      <sphereGeometry args={[2.2, 64, 64]} />
      <shaderMaterial args={[shaderArgs]} />
    </mesh>
  );
}

function Starfield({ scrollProgressRef }) {
  const pointsRef = useRef();

  const { positions, colors } = useMemo(() => {
    const count = 2800;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#00F5D4'),
      new THREE.Color('#a78bfa'),
      new THREE.Color('#FF6D00')
    ];

    for (let i = 0; i < count; i++) {
      const r = 14 + Math.random() * 65;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi) - 10;

      const c = palette[i % 10 === 0 ? 1 : i % 13 === 0 ? 2 : i % 25 === 0 ? 3 : 0];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const p = scrollProgressRef.current || 0;
    pointsRef.current.rotation.y += delta * 0.015;
    pointsRef.current.rotation.x = p * 0.45;
    pointsRef.current.position.z = p * 12;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={colors.length / 3} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.11} vertexColors transparent opacity={0.88} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function CosmicEarth({ scrollProgressRef }) {
  const groupRef = useRef();
  const earthRef = useRef();
  const cloudsRef = useRef();
  const satRingRef = useRef();
  const satRef = useRef();

  const { dayTex, nightTex, cloudTex } = useMemo(() => createEarthTextures(), []);

  useFrame((state, delta) => {
    const p = scrollProgressRef.current || 0;
    const t = state.clock.getElapsedTime();

    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.085;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.11;
    }
    if (satRingRef.current) {
      satRingRef.current.rotation.z = t * 0.15;
    }
    if (satRef.current) {
      satRef.current.position.x = Math.cos(t * 0.8) * 3.05;
      satRef.current.position.z = Math.sin(t * 0.8) * 3.05;
      satRef.current.position.y = Math.sin(t * 0.8) * 0.8;
    }

    if (groupRef.current) {
      // Smooth spaceflight camera/Earth choreography based on scroll progress
      const targetX = THREE.MathUtils.lerp(2.1, -2.5, Math.min(1, p * 1.8));
      const targetY = THREE.MathUtils.lerp(-0.15, 0.8, p);
      const targetZ = THREE.MathUtils.lerp(0, -3.5, Math.max(0, (p - 0.15) * 1.4));
      const targetScale = p < 0.25 ? 1 + p * 0.45 : Math.max(0.55, 1.11 - (p - 0.25) * 0.7);

      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, 0.06);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.06);
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.06);
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.06));
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0.22 + p * 0.6, 0.05);
    }

    // Subtle camera drift
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, state.pointer.x * 0.35, 0.04);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, state.pointer.y * 0.25, 0.04);
    state.camera.lookAt(0, 0, -1);
  });

  return (
    <group ref={groupRef} position={[2.1, -0.15, 0]}>
      {/* Semi-transparent Photorealistic Earth Sphere */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[2.2, 64, 64]} />
        <meshStandardMaterial
          map={dayTex}
          emissiveMap={nightTex}
          emissive={new THREE.Color('#ffaa44')}
          emissiveIntensity={1.45}
          roughness={0.55}
          metalness={0.2}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Atmospheric Cloud Layer */}
      <mesh ref={cloudsRef} scale={[1.018, 1.018, 1.018]}>
        <sphereGeometry args={[2.2, 48, 48]} />
        <meshStandardMaterial map={cloudTex} transparent opacity={0.55} depthWrite={false} />
      </mesh>

      {/* Atmospheric Fresnel Rim Glow */}
      <AtmosphereShaderMesh />

      {/* Equatorial Orbital Ring */}
      <mesh ref={satRingRef} rotation={[Math.PI / 2.4, 0.3, 0]}>
        <torusGeometry args={[2.95, 0.008, 16, 140]} />
        <meshBasicMaterial color="#00F5D4" transparent opacity={0.42} />
      </mesh>

      {/* Secondary Tilted Violet Ring */}
      <mesh rotation={[-Math.PI / 3.1, -0.45, 0]}>
        <torusGeometry args={[3.25, 0.006, 16, 140]} />
        <meshBasicMaterial color="#7B2CBF" transparent opacity={0.35} />
      </mesh>

      {/* Orbiting Probe Beacon */}
      <mesh ref={satRef}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshBasicMaterial color="#FF6D00" />
      </mesh>
    </group>
  );
}

export default function SpaceBackground({ scrollProgressRef }) {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      {/* Subtle Nebula Backdrop Gradients */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 75% 25%, rgba(0, 245, 212, 0.12), transparent 45%), radial-gradient(circle at 20% 70%, rgba(123, 44, 191, 0.16), transparent 50%), radial-gradient(circle at 80% 85%, rgba(255, 109, 0, 0.09), transparent 45%)'
        }}
      />
      <Canvas
        camera={{ position: [0, 0, 6.8], fov: 46 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.45} color="#a5b4fc" />
        <directionalLight position={[6, 3, 5]} intensity={2.1} color="#e0f2fe" />
        <pointLight position={[-6, -4, -3]} intensity={1.3} color="#7B2CBF" />
        <pointLight position={[4, -3, 3]} intensity={0.9} color="#00F5D4" />
        <Starfield scrollProgressRef={scrollProgressRef} />
        <CosmicEarth scrollProgressRef={scrollProgressRef} />
      </Canvas>
    </div>
  );
}
