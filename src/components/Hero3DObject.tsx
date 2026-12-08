"use client";

import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Edges, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useInView } from 'framer-motion';

/* ─────────────────────────────────────────────
   Pillar Material — Vertical Gradient Shader
   ───────────────────────────────────────────── */
const pillarMaterial = new THREE.ShaderMaterial({
  uniforms: {
    colorTop: { value: new THREE.Color('#161920') },
    colorBottom: { value: new THREE.Color('#000000') },
    height: { value: 24.0 },
  },
  vertexShader: `
    varying vec3 vPosition;
    void main() {
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 colorTop;
    uniform vec3 colorBottom;
    uniform float height;
    varying vec3 vPosition;
    void main() {
      float normalizedY = clamp((vPosition.y + (height / 2.0)) / height, 0.0, 1.0);
      vec3 color = mix(colorBottom, colorTop, normalizedY);
      gl_FragColor = vec4(color, 1.0);
    }
  `,
});

type PillarKind = 'web' | 'app' | 'ai';

const ACCENT_BLUE = '#2B7BB4';
const TEXT_BLUE = '#3D94D1';

/* ─────────────────────────────────────────────
   Platform — Flat diamond with seamless neon edge and solid base
   ───────────────────────────────────────────── */
interface PlatformProps {
  position: [number, number, number];
  size: [number, number]; // width, depth (square)
  kind: PillarKind;
  label?: string;
  sideLabel?: string;
}

const Platform = ({ position, size, kind, label, sideLabel }: PlatformProps) => {
  const [w, d] = size;
  const depth = 18; // Depth of the pillar body for fading into fog

  const groupRef = useRef<THREE.Group>(null);

  // Create a seamless frame geometry using a Shape with a hole
  const frameGeometry = useMemo(() => {
    const t = 0.015;
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2 - t, -d / 2 - t);
    shape.lineTo(w / 2 + t, -d / 2 - t);
    shape.lineTo(w / 2 + t, d / 2 + t);
    shape.lineTo(-w / 2 - t, d / 2 + t);
    shape.lineTo(-w / 2 - t, -d / 2 - t);

    const hole = new THREE.Path();
    hole.moveTo(-w / 2, -d / 2);
    hole.lineTo(-w / 2, d / 2);
    hole.lineTo(w / 2, d / 2);
    hole.lineTo(w / 2, -d / 2);
    hole.lineTo(-w / 2, -d / 2);
    shape.holes.push(hole);

    return new THREE.ShapeGeometry(shape);
  }, [w, d]);

  const bloomGeometry = useMemo(() => {
    const t = 0.09;
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2 - t, -d / 2 - t);
    shape.lineTo(w / 2 + t, -d / 2 - t);
    shape.lineTo(w / 2 + t, d / 2 + t);
    shape.lineTo(-w / 2 - t, d / 2 + t);
    shape.lineTo(-w / 2 - t, -d / 2 - t);

    const hole = new THREE.Path();
    hole.moveTo(-w / 2, -d / 2);
    hole.lineTo(-w / 2, d / 2);
    hole.lineTo(w / 2, d / 2);
    hole.lineTo(w / 2, -d / 2);
    hole.lineTo(-w / 2, -d / 2);
    shape.holes.push(hole);

    return new THREE.ShapeGeometry(shape);
  }, [w, d]);

  const outerGlowGeometry = useMemo(() => {
    const t = 0.22;
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2 - t, -d / 2 - t);
    shape.lineTo(w / 2 + t, -d / 2 - t);
    shape.lineTo(w / 2 + t, d / 2 + t);
    shape.lineTo(-w / 2 - t, d / 2 + t);
    shape.lineTo(-w / 2 - t, -d / 2 - t);

    const hole = new THREE.Path();
    hole.moveTo(-w / 2, -d / 2);
    hole.lineTo(-w / 2, d / 2);
    hole.lineTo(w / 2, d / 2);
    hole.lineTo(w / 2, -d / 2);
    hole.lineTo(-w / 2, -d / 2);
    shape.holes.push(hole);

    return new THREE.ShapeGeometry(shape);
  }, [w, d]);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(clock.getElapsedTime() + position[0]) * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={[0, Math.PI / 4, 0]}>
      {/* 1. Neon Glowing Edge Frame (Seamless) */}
      <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <mesh geometry={frameGeometry}>
          <meshBasicMaterial color={ACCENT_BLUE} />
        </mesh>
        <mesh geometry={bloomGeometry} position={[0, 0, -0.01]}>
          <meshBasicMaterial color={ACCENT_BLUE} transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <mesh geometry={outerGlowGeometry} position={[0, 0, -0.02]}>
          <meshBasicMaterial color={ACCENT_BLUE} transparent opacity={0.11} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      {/* 2. Top Dark Surface */}
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <meshBasicMaterial color="#101318" />
      </mesh>

      {/* Top Display Label */}
      {label && (
        <Text
          position={[0, 0.05, 0]}
          rotation={[-Math.PI / 2, 0, -Math.PI / 4]}
          font="/fonts/space-grotesk-700.woff"
          fontSize={kind === 'ai' ? w * 0.26 : w * 0.21}
          color="#F3F5F8"
          anchorX="center"
          anchorY="middle"
          fillOpacity={0.96}
          letterSpacing={-0.02}
        >
          {label}
        </Text>
      )}

      {/* 3. Pillar Body extending downwards into the fog */}
      <mesh position={[0, -depth / 2 - 0.02, 0]}>
        <boxGeometry args={[w, depth, d]} />
        <primitive object={pillarMaterial} attach="material" />
        <Edges scale={1.001} threshold={15} color={ACCENT_BLUE} transparent opacity={0.24} />
      </mesh>

      {/* 4. Side Label */}
      {sideLabel && (
        <Text
          position={[0, -w * 0.2, d / 2 + 0.05]}
          rotation={[0, 0, 0]}
          font="/fonts/sora-600.woff"
          fontSize={kind === 'ai' ? w * 0.08 : w * 0.088}
          color={TEXT_BLUE}
          anchorX="center"
          anchorY="middle"
          fillOpacity={0.96}
          letterSpacing={kind === 'ai' ? 0.015 : 0.025}
          maxWidth={w * 0.86}
          lineHeight={1.25}
          textAlign="center"
        >
          {sideLabel}
        </Text>
      )}
    </group>
  );
};

/* ─────────────────────────────────────────────
   Main Scene
   ───────────────────────────────────────────── */
const DataArchitectureScene = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      const targetRotationY = (state.pointer.x * Math.PI) / 20;
      const targetRotationX = -(state.pointer.y * Math.PI) / 40;
      groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotationY, 4, delta);
      groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, targetRotationX, 4, delta);
    }
  });

  return (
    <group ref={groupRef} position={[0.85, 0.65, 0]}>
      <ambientLight intensity={0.1} />
      <directionalLight position={[-15, 10, 5]} intensity={1.5} color="#FFFFFF" />
      <directionalLight position={[15, 5, -5]} intensity={0.2} color="#FFFFFF" />
      <fog attach="fog" args={['#000000', 16, 46]} />

      {/* ── Platforms Stepping Up — balanced scale & unobstructed framing ── */}
      <Platform position={[-2.95, -2.15, 2.95]} size={[3.9, 3.9]} kind="web" label="Web" sideLabel="React · Next.js" />
      <Platform position={[0, -0.4, 0]} size={[3.15, 3.15]} kind="app" label="App" sideLabel="iOS · Android" />
      <Platform position={[2.55, 1.3, -2.55]} size={[2.5, 2.5]} kind="ai" label="AI" sideLabel="Machine Learning" />
    </group>
  );
};

/* ─────────────────────────────────────────────
   Exported Canvas Component
   ───────────────────────────────────────────── */
const Hero3DObject = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapperRef, { margin: '100px' });

  return (
    <div ref={wrapperRef} className="w-full h-full absolute inset-0 pointer-events-none">
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        camera={{
          position: [0, 9.6, 20.5],
          fov: 30,
          near: 0.1,
          far: 100,
        }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <DataArchitectureScene />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Hero3DObject;
