"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Float,
  MeshDistortMaterial,
  Sphere,
  Torus,
  Box,
  Text3D,
  Center,
  Environment,
  Stars,
} from "@react-three/drei";
import * as THREE from "three";

/* ── Floating Coffee Cup ─────────────────────────── */
function CoffeeCup({ position, scale = 1 }) {
  const groupRef = useRef();
  const steamRef1 = useRef();
  const steamRef2 = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.4) * 0.25;
      groupRef.current.position.y =
        position[1] + Math.sin(t * 0.6 + 1) * 0.12;
    }
    if (steamRef1.current) {
      steamRef1.current.position.y = 1.1 + ((t * 0.6) % 1) * 0.5;
      steamRef1.current.material.opacity =
        1 - ((t * 0.6) % 1);
    }
    if (steamRef2.current) {
      steamRef2.current.position.y = 1.1 + (((t * 0.6) + 0.5) % 1) * 0.5;
      steamRef2.current.material.opacity =
        1 - (((t * 0.6) + 0.5) % 1);
    }
  });

  const cupMat = new THREE.MeshStandardMaterial({
    color: "#2d1b0e",
    roughness: 0.3,
    metalness: 0.1,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: "#f5f0e8",
    roughness: 0.5,
  });
  const coffeeMat = new THREE.MeshStandardMaterial({
    color: "#4a2800",
    roughness: 0.8,
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Saucer */}
      <mesh material={plateMat} position={[0, -0.28, 0]}>
        <cylinderGeometry args={[0.9, 0.85, 0.08, 32]} />
      </mesh>
      {/* Cup body */}
      <mesh material={cupMat} position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.45, 0.38, 0.75, 32]} />
      </mesh>
      {/* Coffee surface */}
      <mesh material={coffeeMat} position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.43, 0.43, 0.02, 32]} />
      </mesh>
      {/* Handle */}
      <mesh material={cupMat} position={[0.55, 0.1, 0]}>
        <torusGeometry args={[0.18, 0.05, 8, 16, Math.PI]} />
      </mesh>
      {/* Steam 1 */}
      <mesh ref={steamRef1} position={[-0.1, 1.1, 0]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial
          color="#ffffff"
          transparent
          opacity={0.6}
        />
      </mesh>
      {/* Steam 2 */}
      <mesh ref={steamRef2} position={[0.1, 1.3, 0]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial
          color="#ffffff"
          transparent
          opacity={0.4}
        />
      </mesh>
    </group>
  );
}

/* ── 3D Cat Silhouette (Abstract) ─────────────────── */
function FloatingCat({ position, color = "#2d1b0e", scale = 1 }) {
  const groupRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.z = Math.sin(t * 0.5 + position[0]) * 0.12;
      groupRef.current.position.y =
        position[1] + Math.sin(t * 0.7 + position[2]) * 0.18;
    }
  });

  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.6,
    metalness: 0.1,
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Body */}
      <mesh material={mat} position={[0, 0, 0]}>
        <sphereGeometry args={[0.4, 16, 16]} />
      </mesh>
      {/* Head */}
      <mesh material={mat} position={[0, 0.62, 0]}>
        <sphereGeometry args={[0.28, 16, 16]} />
      </mesh>
      {/* Left ear */}
      <mesh material={mat} position={[-0.16, 0.96, 0]} rotation={[0, 0, -0.6]}>
        <coneGeometry args={[0.1, 0.2, 6]} />
      </mesh>
      {/* Right ear */}
      <mesh material={mat} position={[0.16, 0.96, 0]} rotation={[0, 0, 0.6]}>
        <coneGeometry args={[0.1, 0.2, 6]} />
      </mesh>
      {/* Tail */}
      <mesh material={mat} position={[0.5, -0.1, 0]} rotation={[0, 0, -1]}>
        <torusGeometry args={[0.3, 0.06, 8, 24, Math.PI * 1.4]} />
      </mesh>
    </group>
  );
}

/* ── Animated Particles ───────────────────────────── */
function Particles({ count = 80 }) {
  const mesh = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 14;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 14;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return arr;
  }, [count]);

  useFrame(({ clock }) => {
    if (mesh.current) {
      mesh.current.rotation.y = clock.getElapsedTime() * 0.04;
      mesh.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.03) * 0.1;
    }
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#e07b39"
        transparent
        opacity={0.7}
        sizeAttenuation
      />
    </points>
  );
}

/* ── Distorted Sphere ─────────────────────────────── */
function MorphingSphere({ position }) {
  const ref = useRef();

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.x = clock.getElapsedTime() * 0.2;
      ref.current.rotation.y = clock.getElapsedTime() * 0.15;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={1.2}>
      <mesh ref={ref} position={position}>
        <sphereGeometry args={[1.2, 64, 64]} />
        <MeshDistortMaterial
          color="#8B6914"
          distort={0.35}
          speed={2}
          roughness={0.4}
          metalness={0.3}
          transparent
          opacity={0.6}
        />
      </mesh>
    </Float>
  );
}

/* ── Scroll Reactive Camera ───────────────────────── */
function ScrollCamera({ scrollY }) {
  const { camera } = useThree();

  useFrame(() => {
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      -scrollY * 0.002,
      0.05
    );
    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      6 + scrollY * 0.003,
      0.05
    );
  });

  return null;
}

/* ── Main Scene ───────────────────────────────────── */
export default function HeroScene() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 55 }}
      style={{ background: "transparent" }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} color="#f5f0e8" />
      <pointLight position={[-4, 2, 3]} intensity={0.8} color="#e07b39" />
      <pointLight position={[4, -2, 3]} intensity={0.5} color="#4a7c59" />

      <ScrollCamera scrollY={scrollY} />

      {/* Main coffee cup — center */}
      <CoffeeCup position={[0, -0.3, 0]} scale={1.3} />

      {/* Floating cats */}
      <FloatingCat position={[-3.5, 0.5, -1]} color="#5c3d1e" scale={0.7} />
      <FloatingCat position={[3.2, 0.8, -1.5]} color="#2d1b0e" scale={0.55} />
      <FloatingCat position={[-2.8, -1.5, 0]} color="#8B6914" scale={0.5} />
      <FloatingCat position={[3.8, -1.2, -0.5]} color="#4a7c59" scale={0.45} />

      {/* Background sphere */}
      <MorphingSphere position={[-4, 1, -3]} />

      {/* Particles */}
      <Particles count={100} />

      {/* Torus ring decorative */}
      <Float speed={1.5} rotationIntensity={1} floatIntensity={0.8}>
        <mesh position={[3.5, -0.5, -2]} rotation={[0.8, 0.3, 0.4]}>
          <torusGeometry args={[0.7, 0.08, 16, 60]} />
          <meshStandardMaterial
            color="#e07b39"
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>
      </Float>

      <Float speed={1.2} floatIntensity={0.6}>
        <mesh position={[-4, -0.8, -2.5]} rotation={[0.3, 0.8, 0.2]}>
          <torusGeometry args={[0.5, 0.06, 16, 60]} />
          <meshStandardMaterial
            color="#4a7c59"
            roughness={0.4}
            metalness={0.4}
          />
        </mesh>
      </Float>

      <Environment preset="sunset" />
    </Canvas>
  );
}
