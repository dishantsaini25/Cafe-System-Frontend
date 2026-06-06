"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment, Sparkles, OrbitControls } from "@react-three/drei";

function CoffeeCupModel({ mouseX, mouseY }) {
  const cupRef = useRef(null);
  const groupRef = useRef(null);

  useFrame(() => {
    if (cupRef.current) {
      cupRef.current.rotation.y = mouseX * 0.3;
      cupRef.current.rotation.x = mouseY * 0.2;
    }
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={1} floatIntensity={0.8}>
        <group ref={cupRef}>
          {/* Cup body */}
          <mesh position={[0, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.85, 0.65, 1.3, 64, 64]} />
            <meshStandardMaterial color="#d4622a" roughness={0.25} metalness={0.55} emissive="#5c2a10" emissiveIntensity={0.15} />
          </mesh>
          
          {/* Cup rim */}
          <mesh position={[0, 0.7, 0]} castShadow>
            <torusGeometry args={[0.85, 0.05, 32, 100]} />
            <meshStandardMaterial color="#e8b86d" metalness={0.7} roughness={0.3} />
          </mesh>
          
          {/* Coffee liquid */}
          <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.78, 0.78, 0.08, 64]} />
            <meshStandardMaterial color="#3e2723" roughness={0.15} metalness={0.05} emissive="#1a0a05" emissiveIntensity={0.1} />
          </mesh>
          
          {/* Cup handle */}
          <mesh position={[1.05, 0.15, 0]} castShadow>
            <torusGeometry args={[0.4, 0.09, 32, 80, Math.PI * 1.2]} />
            <meshStandardMaterial color="#d4622a" metalness={0.5} roughness={0.35} />
          </mesh>
          
          {/* Cat ears on cup */}
          <mesh position={[-0.5, 0.9, 0.85]} castShadow>
            <coneGeometry args={[0.22, 0.35, 32]} />
            <meshStandardMaterial color="#d4622a" />
          </mesh>
          <mesh position={[0.5, 0.9, 0.85]} castShadow>
            <coneGeometry args={[0.22, 0.35, 32]} />
            <meshStandardMaterial color="#d4622a" />
          </mesh>
          
          {/* Cat face */}
          <mesh position={[0, 0.45, 0.95]} castShadow>
            <sphereGeometry args={[0.15, 32, 32]} />
            <meshStandardMaterial color="#f5efe6" />
          </mesh>
          
          {/* Eyes */}
          <mesh position={[-0.08, 0.5, 1.05]} castShadow>
            <sphereGeometry args={[0.05, 32, 32]} />
            <meshStandardMaterial color="#2d1a0a" />
          </mesh>
          <mesh position={[0.08, 0.5, 1.05]} castShadow>
            <sphereGeometry args={[0.05, 32, 32]} />
            <meshStandardMaterial color="#2d1a0a" />
          </mesh>
          
          {/* Nose */}
          <mesh position={[0, 0.43, 1.08]} castShadow>
            <sphereGeometry args={[0.04, 32, 32]} />
            <meshStandardMaterial color="#e88070" />
          </mesh>
          
          {/* Steam particles */}
          <Sparkles count={45} scale={1.2} size={0.25} speed={0.6} color="#c9922a" opacity={0.5} position={[0, 1.1, 0]} />
        </group>
      </Float>
      
      {/* Lighting */}
      <pointLight position={[3, 4, 2]} intensity={1.2} color="#f08050" />
      <pointLight position={[-2, 2, 3]} intensity={0.6} color="#6aab7e" />
      <pointLight position={[0, 3, -2]} intensity={0.4} color="#e8b86d" />
      <ambientLight intensity={0.45} />
      <directionalLight position={[2, 5, 3]} intensity={0.8} castShadow />
    </group>
  );
}

export default function CoffeeCup3D({ mouseX, mouseY }) {
  return (
    <div className="w-80 h-80 relative cursor-grab active:cursor-grabbing">
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        style={{ background: "transparent" }}
        gl={{ antialias: true }}
      >
        <CoffeeCupModel mouseX={mouseX} mouseY={mouseY} />
        <Environment preset="sunset" />
      </Canvas>
    </div>
  );
}