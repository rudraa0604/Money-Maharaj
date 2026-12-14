"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useDevicePerf } from "@/frontend/lib/device-perf";

export interface SceneProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
  className?: string;
  cameraPosition?: [number, number, number];
  fov?: number;
}

export function Scene({
  children,
  fallback,
  className,
  cameraPosition = [0, 0.4, 6.2],
  fov = 40,
}: SceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const perf = useDevicePerf();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!perf.webglSupported) {
    return <div className={className}>{fallback}</div>;
  }

  return (
    <div ref={containerRef} className={className}>
      <Canvas
        dpr={[1, perf.maxDpr]}
        frameloop={inView && !perf.reducedMotion ? "always" : "demand"}
        camera={{ position: cameraPosition, fov }}
        gl={{ antialias: perf.tier !== "low", alpha: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#FFFBF2"]} />
        <fog attach="fog" args={["#FFFBF2", 9, 20]} />
        <hemisphereLight args={["#FFFDF7", "#F3D58A", 1.1]} />
        <ambientLight intensity={1.35} color="#FFFDF7" />
        <directionalLight position={[4, 6, 5]} intensity={1.65} color="#FFFDF5" />
        <directionalLight position={[-4, -2, 3]} intensity={0.75} color="#FCE7A2" />
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </div>
  );
}
