"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere, PerspectiveCamera } from "@react-three/drei";
import { useRef } from "react";

function AnimatedShape() {
  const shapeRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    shapeRef.current.rotation.x = Math.cos(t / 4) / 2;
    shapeRef.current.rotation.y = Math.sin(t / 4) / 2;
    shapeRef.current.position.y = Math.sin(t / 1.5) / 2;
  });

  return (
    <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
      <Sphere ref={shapeRef} args={[1, 100, 200]} scale={1.5}>
        <MeshDistortMaterial
          color="#e8b86d" 
          attach="material"
          distort={0.4} 
          speed={2} 
          roughness={0.2}
        />
      </Sphere>
    </Float>
  );
}

export default function ThreeScene() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} />
        <AnimatedShape />
      </Canvas>
    </div>
  );
}