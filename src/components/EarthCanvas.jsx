import React, { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#05070F]">
          <div className="absolute right-[-12%] top-[10%] w-[620px] h-[620px] rounded-full bg-gradient-to-br from-[#00F5D4]/20 via-[#7B2CBF]/25 to-[#05070F] blur-2xl animate-pulse-slow" />
          <div className="absolute right-[4%] top-[18%] w-[420px] h-[420px] rounded-full border border-[#00F5D4]/20 shadow-[0_0_120px_rgba(0,245,212,0.18)]" />
        </div>
      );
    }
    return this.props.children;
  }
}

// Convert (lat, lon) to 2D canvas coordinates on a 1024x512 equirectangular map
function geoToXY(lon, lat, w, h) {
  const x = ((lon + 180) / 360) * w;
  const y = ((90 - lat) / 180) * h;
  return [x, y];
}

function drawPolygon(ctx, coords, w, h) {
  ctx.beginPath();
  coords.forEach(([lon, lat], idx) => {
    const [x, y] = geoToXY(lon, lat, w, h);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
}

function createProceduralEarthTextures() {
  const w = 1024;
  const h = 512;

  // 1. Day/Surface Canvas
  const surfaceCanvas = document.createElement('canvas');
  surfaceCanvas.width = w;
  surfaceCanvas.height = h;
  const ctx = surfaceCanvas.getContext('2d');

  // Deep ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, '#0a1c3a');
  oceanGrad.addColorStop(0.25, '#071636');
  oceanGrad.addColorStop(0.5, '#061a40');
  oceanGrad.addColorStop(0.75, '#071433');
  oceanGrad.addColorStop(1, '#0b1e3d');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle bathymetric grid & currents
  ctx.strokeStyle = 'rgba(0, 245, 212, 0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 18; i++) {
    const y = (i / 18) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Simplified realistic continental outlines (lon, lat)
  const continents = [
    // North America
    [[-168, 65], [-140, 70], [-95, 72], [-75, 62], [-55, 50], [-70, 42], [-81, 25], [-90, 21], [-83, 10], [-78, 8], [-92, 14], [-105, 20], [-115, 32], [-125, 48], [-145, 60]],
    // Greenland
    [[-52, 60], [-42, 62], [-20, 74], [-28, 82], [-58, 80], [-65, 70]],
    // South America
    [[-78, 10], [-62, 10], [-35, -5], [-38, -18], [-50, -32], [-66, -52], [-73, -54], [-75, -38], [-71, -18], [-80, -4]],
    // Europe
    [[-9, 37], [3, 43], [-5, 48], [2, 51], [10, 56], [20, 66], [32, 70], [58, 68], [55, 50], [40, 45], [26, 40], [16, 40], [12, 44], [3, 42], [-5, 36]],
    // Africa
    [[-17, 15], [-6, 35], [10, 37], [32, 31], [43, 12], [51, 11], [41, -4], [35, -24], [20, -35], [14, -22], [9, 4], [-8, 5]],
    // Asia + India + SE Asia
    [[34, 36], [42, 42], [58, 50], [60, 68], [100, 74], [145, 70], [175, 65], [160, 55], [140, 50], [130, 35], [122, 30], [114, 22], [108, 12], [103, 2], [98, 10], [90, 22], [80, 8], [77, 8], [68, 23], [60, 25], [48, 30], [36, 30]],
    // Japan
    [[130, 31], [136, 35], [141, 41], [145, 44], [140, 38], [133, 33]],
    // Indonesia / Borneo / Sumatra
    [[96, 5], [105, -6], [116, -8], [118, 2], [109, 1]],
    // Australia
    [[114, -22], [130, -12], [142, -11], [153, -26], [148, -38], [136, -35], [115, -34]],
    // Antarctica
    [[-180, -72], [-120, -74], [-60, -68], [0, -70], [60, -68], [120, -69], [180, -72], [180, -90], [-180, -90]]
  ];

  // Landmass fill with cosmic emerald-slate tone + terrain texture
  const landGrad = ctx.createLinearGradient(0, 0, w, h);
  landGrad.addColorStop(0, '#1f4e5f');
  landGrad.addColorStop(0.35, '#195c5a');
  landGrad.addColorStop(0.6, '#234c6b');
  landGrad.addColorStop(1, '#183b56');
  ctx.fillStyle = landGrad;
  continents.forEach((poly) => drawPolygon(ctx, poly, w, h));

  // Add golden/violet atmospheric topography speckles on land
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 2400; i++) {
    const rx = Math.random() * w;
    const ry = Math.random() * h;
    const r = 1 + Math.random() * 5;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(0, 245, 212, 0.08)' : i % 3 === 1 ? 'rgba(123, 44, 191, 0.08)' : 'rgba(255, 255, 255, 0.04)';
    ctx.beginPath();
    ctx.arc(rx, ry, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Polar ice highlight
  const iceGrad = ctx.createLinearGradient(0, h * 0.85, 0, h);
  iceGrad.addColorStop(0, 'rgba(224, 242, 254, 0)');
  iceGrad.addColorStop(1, 'rgba(224, 242, 254, 0.55)');
  ctx.fillStyle = iceGrad;
  ctx.fillRect(0, h * 0.85, w, h * 0.15);

  // 2. City Lights Canvas (Emissive night-side map)
  const lightsCanvas = document.createElement('canvas');
  lightsCanvas.width = w;
  lightsCanvas.height = h;
  const lctx = lightsCanvas.getContext('2d');
  lctx.fillStyle = '#000000';
  lctx.fillRect(0, 0, w, h);

  const cityHubs = [
    // India & South Asia
    [77.2, 28.6], [72.8, 19.0], [77.6, 12.9], [80.2, 13.0], [88.3, 22.5], [78.4, 17.3], [73.8, 18.5], [79.8, 6.9],
    // East & SE Asia
    [139.6, 35.6], [135.5, 34.6], [126.9, 37.5], [121.4, 31.2], [116.4, 39.9], [114.1, 22.3], [103.8, 1.35], [100.5, 13.7], [106.6, 10.8], [106.8, -6.2],
    // Middle East & Europe
    [55.2, 25.2], [46.7, 24.7], [31.2, 30.0], [28.9, 41.0], [23.7, 37.9], [12.4, 41.9], [2.35, 48.8], [-0.1, 51.5], [13.4, 52.5], [8.5, 47.3], [-3.7, 40.4], [37.6, 55.7],
    // Americas & Africa & Australia
    [-74.0, 40.7], [-87.6, 41.8], [-118.2, 34.0], [-122.4, 37.7], [-79.3, 43.6], [-99.1, 19.4], [-46.6, -23.5], [-43.1, -22.9], [-58.3, -34.6],
    [28.0, -26.2], [3.37, 6.52], [151.2, -33.8], [144.9, -37.8]
  ];

  cityHubs.forEach(([lon, lat]) => {
    const [cx, cy] = geoToXY(lon, lat, w, h);
    // Core city glow
    const grad = lctx.createRadialGradient(cx, cy, 0, cx, cy, 18);
    grad.addColorStop(0, 'rgba(255, 198, 92, 0.95)');
    grad.addColorStop(0.35, 'rgba(255, 136, 40, 0.45)');
    grad.addColorStop(0.7, 'rgba(0, 245, 212, 0.14)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    lctx.fillStyle = grad;
    lctx.beginPath();
    lctx.arc(cx, cy, 18, 0, Math.PI * 2);
    lctx.fill();

    // Surrounding urban scatter
    for (let j = 0; j < 20; j++) {
      const ox = cx + (Math.random() - 0.5) * 34;
      const oy = cy + (Math.random() - 0.5) * 20;
      lctx.fillStyle = j % 4 === 0 ? 'rgba(0, 245, 212, 0.75)' : 'rgba(255, 200, 100, 0.8)';
      lctx.fillRect(ox, oy, 1.4, 1.4);
    }
  });

  // 3. Clouds Canvas
  const cloudsCanvas = document.createElement('canvas');
  cloudsCanvas.width = w;
  cloudsCanvas.height = h;
  const cctx = cloudsCanvas.getContext('2d');
  cctx.clearRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) {
    const cx = Math.random() * w;
    const cy = Math.random() * h;
    const rx = 20 + Math.random() * 75;
    const ry = 5 + Math.random() * 14;
    const grad = cctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
    grad.addColorStop(0, 'rgba(220, 245, 255, 0.18)');
    grad.addColorStop(1, 'rgba(220, 245, 255, 0)');
    cctx.fillStyle = grad;
    cctx.beginPath();
    cctx.ellipse(cx, cy, rx, ry, (Math.random() - 0.5) * 0.4, 0, Math.PI * 2);
    cctx.fill();
  }

  const surfaceTex = new THREE.CanvasTexture(surfaceCanvas);
  const lightsTex = new THREE.CanvasTexture(lightsCanvas);
  const cloudsTex = new THREE.CanvasTexture(cloudsCanvas);
  surfaceTex.colorSpace = THREE.SRGBColorSpace;
  lightsTex.colorSpace = THREE.SRGBColorSpace;
  return { surfaceTex, lightsTex, cloudsTex };
}

// Custom Fresnel atmospheric rim shader
const atmosphereVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPositionNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPositionNormal = normalize((modelViewMatrix * vec4(position, 1.0)).xyz);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPositionNormal;
  uniform vec3 colorCyan;
  uniform vec3 colorViolet;
  void main() {
    float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
    float mixFactor = clamp((vNormal.y + 1.0) * 0.5, 0.0, 1.0);
    vec3 glow = mix(colorViolet, colorCyan, mixFactor);
    gl_FragColor = vec4(glow, 1.0) * intensity * 1.15;
  }
`;

function EarthScene({ scrollProgressRef }) {
  const earthGroupRef = useRef();
  const globeRef = useRef();
  const cloudsRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const dustRef = useRef();

  const { surfaceTex, lightsTex, cloudsTex } = useMemo(() => createProceduralEarthTextures(), []);

  const atmosphereUniforms = useMemo(
    () => ({
      colorCyan: { value: new THREE.Color('#00F5D4') },
      colorViolet: { value: new THREE.Color('#7B2CBF') }
    }),
    []
  );

  // Floating cosmic dust particles
  const dustPositions = useMemo(() => {
    const count = 420;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 26;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 18;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const progress = scrollProgressRef?.current ?? 0;

    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.075;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.098;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.14;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.1;
    }
    if (dustRef.current) {
      dustRef.current.rotation.y += delta * 0.015;
      dustRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.25;
    }

    // Smooth camera & Earth flight choreography synced to page scroll (0 -> 1)
    if (earthGroupRef.current) {
      const targetX = THREE.MathUtils.lerp(1.75, -1.65, Math.min(1, progress * 1.45));
      const targetY = THREE.MathUtils.lerp(-0.1, 0.45, Math.sin(progress * Math.PI));
      const targetZ = THREE.MathUtils.lerp(0.0, -2.2, Math.sin(progress * Math.PI * 0.85));

      earthGroupRef.current.position.x = THREE.MathUtils.lerp(earthGroupRef.current.position.x, targetX, 0.05);
      earthGroupRef.current.position.y = THREE.MathUtils.lerp(earthGroupRef.current.position.y, targetY, 0.05);
      earthGroupRef.current.position.z = THREE.MathUtils.lerp(earthGroupRef.current.position.z, targetZ, 0.05);

      const targetRotX = 0.22 + progress * 0.55;
      earthGroupRef.current.rotation.x = THREE.MathUtils.lerp(earthGroupRef.current.rotation.x, targetRotX, 0.05);
    }

    // Subtle camera fly-through feel
    const camZ = 6.2 - Math.sin(progress * Math.PI) * 1.35;
    const camY = progress * 0.65;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, camZ, 0.04);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, camY, 0.04);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <color attach="background" args={['#05070F']} />
      <ambientLight intensity={0.42} color="#8ab4ff" />
      <directionalLight position={[6, 3, 5]} intensity={2.1} color="#e0f7ff" />
      <pointLight position={[-6, -3, -4]} intensity={1.5} color="#7B2CBF" />
      <pointLight position={[3, 4, -3]} intensity={1.1} color="#00F5D4" />

      <Stars radius={85} depth={60} count={3600} factor={3.6} saturation={0.45} fade speed={0.5} />

      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={dustPositions.length / 3} array={dustPositions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.045} color="#00F5D4" transparent opacity={0.45} sizeAttenuation />
      </points>

      <group ref={earthGroupRef} position={[1.75, -0.1, 0]}>
        {/* Main Semi-Transparent Photorealistic Earth */}
        <mesh ref={globeRef}>
          <sphereGeometry args={[2.15, 64, 64]} />
          <meshStandardMaterial
            map={surfaceTex}
            emissiveMap={lightsTex}
            emissive={new THREE.Color('#ffbe55')}
            emissiveIntensity={1.15}
            roughness={0.55}
            metalness={0.18}
            transparent
            opacity={0.88}
          />
        </mesh>

        {/* Swirling Cloud Layer */}
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[2.19, 48, 48]} />
          <meshStandardMaterial map={cloudsTex} transparent opacity={0.42} depthWrite={false} />
        </mesh>

        {/* Subtle Orbital Telemetry Wireframe */}
        <mesh>
          <sphereGeometry args={[2.22, 24, 18]} />
          <meshBasicMaterial color="#00F5D4" wireframe transparent opacity={0.055} />
        </mesh>

        {/* Fresnel Atmospheric Blue/Violet Rim Glow */}
        <mesh scale={1.14}>
          <sphereGeometry args={[2.15, 48, 48]} />
          <shaderMaterial
            vertexShader={atmosphereVertexShader}
            fragmentShader={atmosphereFragmentShader}
            uniforms={atmosphereUniforms}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
            transparent
            depthWrite={false}
          />
        </mesh>

        {/* Orbital Flight Trajectory Rings */}
        <group rotation={[Math.PI / 3.2, 0.35, 0]}>
          <mesh ref={ring1Ref}>
            <torusGeometry args={[2.75, 0.008, 12, 120]} />
            <meshBasicMaterial color="#00F5D4" transparent opacity={0.35} />
          </mesh>
        </group>

        <group rotation={[-Math.PI / 4, -0.5, 0.2]}>
          <mesh ref={ring2Ref}>
            <torusGeometry args={[3.05, 0.006, 12, 120]} />
            <meshBasicMaterial color="#FF6D00" transparent opacity={0.28} />
          </mesh>
        </group>
      </group>
    </>
  );
}

export default function EarthCanvas({ scrollProgressRef }) {
  return (
    <WebGLErrorBoundary>
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <Canvas
          camera={{ position: [0, 0, 6.2], fov: 45 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <EarthScene scrollProgressRef={scrollProgressRef} />
        </Canvas>
        {/* Subtle cosmic vignette for crisp readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#05070F]/40 via-transparent to-[#05070F]/85" />
      </div>
    </WebGLErrorBoundary>
  );
}
