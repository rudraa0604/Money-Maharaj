"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { Particles } from "./Particles";
import { useDevicePerf } from "@/frontend/lib/device-perf";

function createRupeeFaceTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0, "#FFF5C0");
  grad.addColorStop(0.68, "#F3C856");
  grad.addColorStop(1, "#C9962B");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#A97817";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(128, 128, 102, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#0B1F3A";
  ctx.font = "bold 120px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("₹", 128, 134);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function GoldRupeeCoin({
  position,
  rotation = [0.2, 0.3, 0],
  scale = 1,
  texture,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  texture: THREE.CanvasTexture | null;
}) {
  return (
    <Float speed={1.8} rotationIntensity={0.45} floatIntensity={0.55}>
      <group position={position} rotation={rotation} scale={scale}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.1, 32]} />
          <meshStandardMaterial
            color="#E8B948"
            emissive="#C9962B"
            emissiveIntensity={0.18}
            metalness={0.35}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[0, 0, 0.052]}>
          <circleGeometry args={[0.5, 32]} />
          <meshStandardMaterial
            map={texture ?? undefined}
            color={texture ? "#FFFFFF" : "#F3D58A"}
            emissive="#F3D58A"
            emissiveIntensity={0.15}
            metalness={0.22}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0, -0.052]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[0.5, 32]} />
          <meshStandardMaterial
            map={texture ?? undefined}
            color={texture ? "#FFFFFF" : "#F3D58A"}
            emissive="#F3D58A"
            emissiveIntensity={0.15}
            metalness={0.22}
            roughness={0.3}
          />
        </mesh>
      </group>
    </Float>
  );
}

function RisingGrowthBars() {
  const heights = [0.7, 1.15, 1.65, 2.25];
  const xOffsets = [-1.05, -0.35, 0.35, 1.05];

  return (
    <group position={[0.15, -0.85, 0]}>
      {/* Base plinth */}
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[3.1, 0.14, 1.1]} />
        <meshStandardMaterial color="#0B1F3A" roughness={0.35} metalness={0.25} />
      </mesh>

      {/* Rising emerald bars */}
      {heights.map((h, i) => (
        <mesh key={i} position={[xOffsets[i], h / 2, 0]}>
          <boxGeometry args={[0.46, h, 0.46]} />
          <meshStandardMaterial
            color={i === 3 ? "#22A348" : "#1E8E3E"}
            roughness={0.28}
            metalness={0.18}
          />
        </mesh>
      ))}

      {/* Golden upward-right growth arrow */}
      <group position={[-0.08, 1.55, 0.42]} rotation={[0, 0, -0.78]}>
        <mesh>
          <cylinderGeometry args={[0.06, 0.06, 2.55, 16]} />
          <meshStandardMaterial
            color="#E8B948"
            emissive="#C9962B"
            emissiveIntensity={0.32}
            metalness={0.35}
            roughness={0.24}
          />
        </mesh>
        <mesh position={[0, 1.42, 0]}>
          <coneGeometry args={[0.19, 0.44, 20]} />
          <meshStandardMaterial
            color="#FCE7A2"
            emissive="#C9962B"
            emissiveIntensity={0.35}
            metalness={0.35}
            roughness={0.22}
          />
        </mesh>
      </group>
    </group>
  );
}

export function HeroObjects() {
  const rootRef = useRef<THREE.Group>(null);
  const perf = useDevicePerf();
  const coinTexture = useMemo(() => createRupeeFaceTexture(), []);

  useEffect(() => {
    return () => {
      coinTexture?.dispose();
    };
  }, [coinTexture]);

  useFrame(({ pointer, clock }) => {
    const root = rootRef.current;
    if (!root || perf.reducedMotion) return;

    const targetRotY = pointer.x * 0.22 + Math.sin(clock.getElapsedTime() * 0.35) * 0.06;
    const targetRotX = -pointer.y * 0.12;
    root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, targetRotY, 0.06);
    root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, targetRotX, 0.06);
  });

  const coinCount = perf.tier === "low" ? 2 : 4;

  return (
    <>
      <group ref={rootRef}>
        <RisingGrowthBars />
        <GoldRupeeCoin
          position={[-1.45, 1.05, 0.55]}
          rotation={[0.25, 0.4, -0.1]}
          scale={0.95}
          texture={coinTexture}
        />
        <GoldRupeeCoin
          position={[1.55, 1.25, 0.45]}
          rotation={[-0.2, -0.45, 0.15]}
          scale={0.85}
          texture={coinTexture}
        />
        {coinCount > 2 && (
          <>
            <GoldRupeeCoin
              position={[-1.65, -0.35, -0.35]}
              rotation={[0.15, 0.25, 0.1]}
              scale={0.62}
              texture={coinTexture}
            />
            <GoldRupeeCoin
              position={[1.65, -0.15, -0.25]}
              rotation={[-0.1, -0.3, -0.12]}
              scale={0.68}
              texture={coinTexture}
            />
          </>
        )}
      </group>

      {perf.enableParticles && <Particles count={perf.tier === "high" ? 26 : 14} />}

      {perf.enableBloom && (
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={0.25}
            luminanceThreshold={0.88}
            mipmapBlur
          />
        </EffectComposer>
      )}
    </>
  );
}
