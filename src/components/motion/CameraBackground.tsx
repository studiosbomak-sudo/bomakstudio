"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  RealisticCamera,
  ShatterProvider,
} from "@/components/motion/RealisticCamera";

type PointerState = {
  targetShatter: number;
  targetRotX: number;
  targetRotY: number;
};

function HoloRings({ shatter }: { shatter: RefObject<number> }) {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const ring3 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const s = shatter.current;
    if (ring1.current) {
      ring1.current.rotation.z = t * 0.22;
      ring1.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.12) * 0.08;
      ring1.current.scale.setScalar(1 + s * 0.35);
      const m = ring1.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.35 + s * 0.35;
    }
    if (ring2.current) {
      ring2.current.rotation.z = -t * 0.16;
      ring2.current.rotation.y = Math.PI / 2.5;
      ring2.current.scale.setScalar(1 + s * 0.45);
      const m = ring2.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.28 + s * 0.4;
    }
    if (ring3.current) {
      ring3.current.rotation.z = t * 0.11;
      ring3.current.rotation.x = -Math.PI / 5;
      ring3.current.scale.setScalar(0.85 + s * 0.5);
      const m = ring3.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.18 + s * 0.3;
    }
  });

  return (
    <group>
      <mesh ref={ring1}>
        <torusGeometry args={[3.5, 0.015, 16, 96]} />
        <meshBasicMaterial color="#00f3ff" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <mesh ref={ring2}>
        <torusGeometry args={[3.5, 0.012, 16, 96]} />
        <meshBasicMaterial color="#ff00ff" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh ref={ring3}>
        <torusGeometry args={[4.2, 0.01, 12, 80]} />
        <meshBasicMaterial color="#00a7f2" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  );
}

function SparkField({ shatter }: { shatter: RefObject<number> }) {
  const points = useRef<THREE.Points>(null);
  const sparkData = useRef<{
    positions: Float32Array;
    velocities: [number, number, number][];
  } | null>(null);

  if (!sparkData.current) {
    const count = 120;
    const pos = new Float32Array(count * 3);
    const vel: [number, number, number][] = [];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 2;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 2;
      const dir = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5,
      )
        .normalize()
        .multiplyScalar(0.8 + Math.random() * 1.6);
      vel.push([dir.x, dir.y, dir.z]);
    }
    sparkData.current = { positions: pos, velocities: vel };
  }

  useFrame((_, delta) => {
    if (!points.current || !sparkData.current) return;
    const s = shatter.current;
    const { positions, velocities } = sparkData.current;
    for (let i = 0; i < velocities.length; i++) {
      const i3 = i * 3;
      positions[i3] += velocities[i][0] * delta * (0.4 + s * 2.2);
      positions[i3 + 1] += velocities[i][1] * delta * (0.4 + s * 2.2);
      positions[i3 + 2] += velocities[i][2] * delta * (0.4 + s * 2.2);
      const d =
        positions[i3] * positions[i3] +
        positions[i3 + 1] * positions[i3 + 1] +
        positions[i3 + 2] * positions[i3 + 2];
      if (d > 64) {
        positions[i3] = (Math.random() - 0.5) * 1.2;
        positions[i3 + 1] = (Math.random() - 0.5) * 1.2;
        positions[i3 + 2] = (Math.random() - 0.5) * 1.2;
      }
    }
    points.current.geometry.attributes.position.needsUpdate = true;
    const mat = points.current.material as THREE.PointsMaterial;
    mat.opacity = 0.15 + s * 0.7;
    mat.size = 0.03 + s * 0.06;
  });

  const pos = sparkData.current.positions;

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={pos.length / 3}
          array={pos}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#00f3ff"
        size={0.04}
        transparent
        opacity={0.2}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function CinematicRig({
  pointer,
  shatterAmount,
}: {
  pointer: RefObject<PointerState>;
  shatterAmount: RefObject<number>;
}) {
  const main = useRef<THREE.Group>(null);
  const model = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = pointer.current;
    if (!main.current || !model.current || !p) return;

    // Frame-rate independent easing — slower, smoother morph
    const shatterEase = 1 - Math.exp(-1.6 * delta);
    const rotEase = 1 - Math.exp(-2.2 * delta);

    shatterAmount.current +=
      (p.targetShatter - shatterAmount.current) * shatterEase;

    main.current.rotation.y +=
      (p.targetRotY - main.current.rotation.y) * rotEase;
    main.current.rotation.x +=
      (p.targetRotX - main.current.rotation.x) * rotEase;
    main.current.position.y = Math.sin(t * 0.7) * 0.18;
    main.current.rotation.z = Math.cos(t * 0.45) * 0.028;

    // Soft cinematic drift when idle (assembled)
    const idle = 1 - shatterAmount.current;
    model.current.rotation.y = t * 0.055 * idle;
    model.current.position.x = Math.sin(t * 0.1) * 0.28 * idle;
    model.current.position.z = Math.cos(t * 0.08) * 0.2 * idle;
  });

  return (
    <group ref={main}>
      <group ref={model} scale={0.58}>
        <ShatterProvider amount={shatterAmount}>
          <RealisticCamera />
        </ShatterProvider>
        <HoloRings shatter={shatterAmount} />
        <SparkField shatter={shatterAmount} />
      </group>
    </group>
  );
}

function ToneMappingSetup() {
  const { gl } = useThree();
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.4;
  }, [gl]);
  return null;
}

function Scene({ pointer }: { pointer: RefObject<PointerState> }) {
  const shatterAmount = useRef(0);

  return (
    <>
      <ToneMappingSetup />
      <ambientLight intensity={1.15} />
      <directionalLight position={[5, 8, 10]} intensity={3.4} color="#00f3ff" />
      <directionalLight position={[-6, -4, -5]} intensity={2.9} color="#ff00ff" />
      <directionalLight position={[0, 6, -8]} intensity={2} color="#ffaa00" />
      <pointLight position={[0, 0, 4]} intensity={1.2} color="#00a7f2" distance={18} />
      <CinematicRig pointer={pointer} shatterAmount={shatterAmount} />
    </>
  );
}

export function CameraBackground() {
  const [enabled, setEnabled] = useState(false);
  const pointer = useRef<PointerState>({
    targetShatter: 0,
    targetRotX: 0,
    targetRotY: 0,
  });
  const stopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(!reduced);
    if (reduced) return;

    const onMove = (clientX: number, clientY: number, reassembleMs: number) => {
      const nx = (clientX / window.innerWidth) * 2 - 1;
      const ny = -(clientY / window.innerHeight) * 2 + 1;
      // Gentler cursor influence for smoother tracking
      pointer.current.targetRotY = nx * 0.48;
      pointer.current.targetRotX = -ny * 0.32;
      pointer.current.targetShatter = 0.85;

      if (stopTimer.current) clearTimeout(stopTimer.current);
      stopTimer.current = setTimeout(() => {
        pointer.current.targetShatter = 0;
      }, reassembleMs);
    };

    const onMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY, 750);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY, 1000);
    };

    // Periodic auto-pulse so the VFX stays alive without pointer input
    const pulse = window.setInterval(() => {
      if (pointer.current.targetShatter > 0.15) return;
      pointer.current.targetShatter = 0.4;
      window.setTimeout(() => {
        if (pointer.current.targetShatter <= 0.45) {
          pointer.current.targetShatter = 0;
        }
      }, 1600);
    }, 9000);

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.clearInterval(pulse);
      if (stopTimer.current) clearTimeout(stopTimer.current);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      className="camera-bg pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden
    >
      <div className="absolute inset-0 opacity-90 md:opacity-100">
        <Canvas
          dpr={[1, 1.5]}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
            premultipliedAlpha: false,
          }}
          camera={{ position: [0, 0.4, 12], fov: 42, near: 0.1, far: 80 }}
          style={{ width: "100%", height: "100%", background: "transparent" }}
        >
          <Suspense fallback={null}>
            <Scene pointer={pointer} />
          </Suspense>
        </Canvas>
      </div>
    </div>
  );
}
