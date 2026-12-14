"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import type { Service3DObjectId } from "@/config/services";
import { SITE_THEME } from "@/config/theme";
import { useDevicePerf } from "@/frontend/lib/device-perf";

function ServiceMesh({ objectId }: { objectId: Service3DObjectId }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.getElapsedTime();
    g.rotation.y = Math.sin(t * 0.8) * 0.35;
    g.position.y = Math.sin(t * 1.4) * 0.06;
  });

  switch (objectId) {
    case "bar-chart":
      return (
        <group ref={groupRef} position={[0, -0.35, 0]}>
          <mesh position={[-0.45, 0.25, 0]}>
            <boxGeometry args={[0.26, 0.5, 0.26]} />
            <meshStandardMaterial color="#1E8E3E" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[0.26, 0.9, 0.26]} />
            <meshStandardMaterial color="#1E8E3E" roughness={0.3} />
          </mesh>
          <mesh position={[0.45, 0.65, 0]}>
            <boxGeometry args={[0.26, 1.3, 0.26]} />
            <meshStandardMaterial color="#C9962B" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
      );

    case "coin-stack":
      return (
        <group ref={groupRef} position={[0, -0.25, 0]}>
          {[0, 0.18, 0.36, 0.54].map((y, idx) => (
            <mesh key={idx} position={[idx % 2 === 0 ? -0.15 : 0.15, y, 0]}>
              <cylinderGeometry args={[0.42, 0.42, 0.12, 24]} />
              <meshStandardMaterial
                color={idx === 3 ? "#F3D58A" : "#C9962B"}
                metalness={0.85}
                roughness={0.22}
              />
            </mesh>
          ))}
        </group>
      );

    case "gold-bars":
      return (
        <group ref={groupRef} position={[0, -0.1, 0]}>
          <mesh position={[-0.28, -0.12, 0.12]} rotation={[0, 0.2, 0]}>
            <boxGeometry args={[0.95, 0.28, 0.48]} />
            <meshStandardMaterial color="#D9A438" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh position={[0.22, 0.2, -0.08]} rotation={[0, -0.25, 0]}>
            <boxGeometry args={[0.85, 0.26, 0.44]} />
            <meshStandardMaterial color="#E5E7EB" metalness={0.9} roughness={0.18} />
          </mesh>
        </group>
      );

    case "shield-health":
      return (
        <group ref={groupRef}>
          <mesh>
            <cylinderGeometry args={[0.68, 0.45, 0.16, 6]} />
            <meshStandardMaterial color="#1E8E3E" roughness={0.3} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.09, 0]}>
            <boxGeometry args={[0.55, 0.08, 0.18]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.09, 0]}>
            <boxGeometry args={[0.18, 0.08, 0.55]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
          </mesh>
        </group>
      );

    case "shield-life":
      return (
        <group ref={groupRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.7, 0.45, 0.18, 6]} />
            <meshStandardMaterial color="#0B1F3A" roughness={0.3} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.11]}>
            <torusGeometry args={[0.32, 0.07, 12, 24]} />
            <meshStandardMaterial color="#C9962B" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      );

    case "wallet-general":
      return (
        <group ref={groupRef}>
          <mesh>
            <boxGeometry args={[1.15, 0.78, 0.34]} />
            <meshStandardMaterial color="#0B1F3A" roughness={0.4} metalness={0.2} />
          </mesh>
          <mesh position={[0.38, 0.02, 0.19]}>
            <boxGeometry args={[0.42, 0.24, 0.1]} />
            <meshStandardMaterial color="#C9962B" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      );

    case "id-card":
      return (
        <group ref={groupRef}>
          <mesh>
            <boxGeometry args={[1.3, 0.84, 0.1]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
          </mesh>
          <mesh position={[-0.36, 0.04, 0.06]}>
            <boxGeometry args={[0.32, 0.42, 0.04]} />
            <meshStandardMaterial color="#C9962B" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[0.22, 0.14, 0.06]}>
            <boxGeometry args={[0.56, 0.1, 0.03]} />
            <meshStandardMaterial color="#0B1F3A" roughness={0.35} />
          </mesh>
          <mesh position={[0.22, -0.08, 0.06]}>
            <boxGeometry args={[0.56, 0.08, 0.03]} />
            <meshStandardMaterial color="#1E8E3E" roughness={0.35} />
          </mesh>
        </group>
      );

    case "claim-shield":
      return (
        <group ref={groupRef}>
          <mesh position={[-0.12, 0, 0]}>
            <boxGeometry args={[0.92, 1.12, 0.12]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
          </mesh>
          <mesh position={[0.25, -0.15, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.12, 24]} />
            <meshStandardMaterial color="#1E8E3E" roughness={0.25} metalness={0.2} />
          </mesh>
        </group>
      );
  }
}

export function ServiceObjectFallback({ objectId }: { objectId: Service3DObjectId }) {
  const isDark = SITE_THEME === "dark-fintech";
  const palette: Record<Service3DObjectId, { bg: string; accent: string }> = isDark
    ? {
        "bar-chart": { bg: "#142C46", accent: "#20A875" },
        "coin-stack": { bg: "#142C46", accent: "#66D9A5" },
        "gold-bars": { bg: "#142C46", accent: "#66D9A5" },
        "shield-health": { bg: "#142C46", accent: "#20A875" },
        "shield-life": { bg: "#142C46", accent: "#66D9A5" },
        "wallet-general": { bg: "#142C46", accent: "#20A875" },
        "id-card": { bg: "#142C46", accent: "#66D9A5" },
        "claim-shield": { bg: "#142C46", accent: "#20A875" },
      }
    : {
        "bar-chart": { bg: "#E6F5EA", accent: "#1E8E3E" },
        "coin-stack": { bg: "#FFF4DC", accent: "#C9962B" },
        "gold-bars": { bg: "#FFF4DC", accent: "#C9962B" },
        "shield-health": { bg: "#E6F5EA", accent: "#1E8E3E" },
        "shield-life": { bg: "#EEF2F7", accent: "#0B1F3A" },
        "wallet-general": { bg: "#FFF4DC", accent: "#0B1F3A" },
        "id-card": { bg: "#EEF2F7", accent: "#C9962B" },
        "claim-shield": { bg: "#E6F5EA", accent: "#1E8E3E" },
      };
  const colors = palette[objectId];

  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
      style={{
        background: isDark
          ? `radial-gradient(circle at 50% 45%, #1A3A5C 0%, #0B1D32 100%)`
          : `radial-gradient(circle at 50% 45%, #FFFFFF 0%, ${colors.bg} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 120 96"
        className="h-20 w-24 drop-shadow-sm"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {objectId === "bar-chart" && (
          <>
            <rect x="20" y="54" width="18" height="26" rx="4" fill="#1E8E3E" fillOpacity="0.75" />
            <rect x="46" y="38" width="18" height="42" rx="4" fill="#1E8E3E" fillOpacity="0.9" />
            <rect x="72" y="18" width="18" height="62" rx="4" fill="#C9962B" />
            <path d="M24 44L54 26L84 12" stroke="#0B1F3A" strokeWidth="3.5" strokeLinecap="round" />
          </>
        )}
        {objectId === "coin-stack" && (
          <>
            <ellipse cx="60" cy="70" rx="28" ry="10" fill="#C9962B" />
            <ellipse cx="60" cy="57" rx="28" ry="10" fill="#D9A438" />
            <ellipse cx="60" cy="44" rx="28" ry="10" fill="#F3D58A" />
            <text x="60" y="49" textAnchor="middle" fill="#0B1F3A" fontSize="14" fontWeight="700">₹</text>
          </>
        )}
        {objectId === "gold-bars" && (
          <>
            <rect x="22" y="48" width="48" height="20" rx="4" fill="#C9962B" />
            <rect x="48" y="30" width="48" height="20" rx="4" fill="#D1D5DB" stroke="#9CA3AF" strokeWidth="1.5" />
          </>
        )}
        {objectId === "shield-health" && (
          <>
            <path d="M60 14L90 26V48C90 66 76 78 60 84C44 78 30 66 30 48V26L60 14Z" fill="#1E8E3E" />
            <rect x="55" y="34" width="10" height="28" rx="2" fill="#FFFFFF" />
            <rect x="46" y="43" width="28" height="10" rx="2" fill="#FFFFFF" />
          </>
        )}
        {objectId === "shield-life" && (
          <>
            <path d="M60 14L90 26V48C90 66 76 78 60 84C44 78 30 66 30 48V26L60 14Z" fill="#0B1F3A" />
            <circle cx="60" cy="48" r="14" stroke="#F3D58A" strokeWidth="4.5" />
          </>
        )}
        {objectId === "wallet-general" && (
          <>
            <rect x="22" y="26" width="76" height="46" rx="10" fill="#0B1F3A" />
            <rect x="64" y="41" width="36" height="16" rx="6" fill="#C9962B" />
            <circle cx="74" cy="49" r="3.5" fill="#FFFBF2" />
          </>
        )}
        {objectId === "id-card" && (
          <>
            <rect x="18" y="24" width="84" height="50" rx="8" fill="#FFFFFF" stroke="#C9962B" strokeWidth="2.5" />
            <rect x="26" y="34" width="20" height="26" rx="4" fill="#F3D58A" />
            <rect x="54" y="36" width="38" height="7" rx="3" fill="#0B1F3A" />
            <rect x="54" y="49" width="30" height="6" rx="3" fill="#1E8E3E" />
          </>
        )}
        {objectId === "claim-shield" && (
          <>
            <rect x="28" y="18" width="48" height="60" rx="6" fill="#FFFFFF" stroke="#0B1F3A" strokeWidth="2.5" />
            <line x1="38" y1="34" x2="66" y2="34" stroke="#C9962B" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="38" y1="46" x2="62" y2="46" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="74" cy="62" r="15" fill="#1E8E3E" />
            <path d="M68 62L72 66L81 57" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </svg>
    </div>
  );
}

export default function ServiceObject3D({
  objectId,
}: {
  objectId: Service3DObjectId;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const perf = useDevicePerf();

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setVisible(entry.isIntersecting);
        }
      },
      { rootMargin: "120px", threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!perf.webglSupported || perf.tier === "low" || !visible) {
    return (
      <div ref={hostRef} className="h-full w-full">
        <ServiceObjectFallback objectId={objectId} />
      </div>
    );
  }

  return (
    <div ref={hostRef} className="h-full w-full">
      <Canvas
        dpr={[1, perf.maxDpr]}
        frameloop={perf.reducedMotion ? "demand" : "always"}
        camera={{ position: [0, 0.25, 2.8], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color
          attach="background"
          args={[SITE_THEME === "dark-fintech" ? "#0B1D32" : "#FFFBF2"]}
        />
        <ambientLight intensity={1.15} color="#FFFFFF" />
        <directionalLight position={[3, 4, 4]} intensity={1.3} color="#FFF8E6" />
        <Suspense fallback={null}>
          <ServiceMesh objectId={objectId} />
        </Suspense>
      </Canvas>
    </div>
  );
}
