"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface ParticleSpec {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  phase: number;
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function Particles({ count = 24 }: { count?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  const items = useMemo<ParticleSpec[]>(() => {
    return Array.from({ length: count }, (_, idx) => ({
      x: (seededUnit(idx + 1) - 0.5) * 6.5,
      y: (seededUnit(idx + 31) - 0.5) * 4.2,
      z: (seededUnit(idx + 71) - 0.5) * 3.0 - 1.2,
      scale: 0.03 + seededUnit(idx + 101) * 0.045,
      speed: 0.4 + seededUnit(idx + 131) * 0.5,
      phase: seededUnit(idx + 171) * Math.PI * 2,
    }));
  }, [count]);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    const t = clock.getElapsedTime();
    group.children.forEach((child, index) => {
      const spec = items[index];
      if (!spec) return;
      child.position.y = spec.y + Math.sin(t * spec.speed + spec.phase) * 0.18;
    });
  });

  return (
    <group ref={groupRef}>
      {items.map((spec, idx) => (
        <mesh
          key={idx}
          position={[spec.x, spec.y, spec.z]}
          scale={spec.scale}
        >
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial
            color="#F3D58A"
            emissive="#C9962B"
            emissiveIntensity={0.45}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}
