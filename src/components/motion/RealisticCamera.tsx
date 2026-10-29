"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type ShatterApi = {
  amount: RefObject<number>;
};

const ShatterContext = createContext<ShatterApi | null>(null);

export function ShatterProvider({
  amount,
  children,
}: {
  amount: RefObject<number>;
  children: ReactNode;
}) {
  return (
    <ShatterContext.Provider value={{ amount }}>{children}</ShatterContext.Provider>
  );
}

type PartProps = {
  shatter: [number, number, number];
  rotMult?: number;
  children: ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
};

/** One shatterable mesh/group with holographic wireframe ghost. */
function CameraPart({
  shatter,
  rotMult = 1,
  children,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: PartProps) {
  const group = useRef<THREE.Group>(null);
  const ghost = useRef<THREE.Group>(null);
  const api = useContext(ShatterContext);
  const homePos = useMemo(() => new THREE.Vector3(...position), [position]);
  const homeRot = useMemo(() => new THREE.Euler(...rotation), [rotation]);
  const dir = useMemo(() => new THREE.Vector3(...shatter), [shatter]);

  useEffect(() => {
    const solid = group.current;
    const ghostRoot = ghost.current;
    if (!solid || !ghostRoot) return;

    while (ghostRoot.children.length > 0) {
      ghostRoot.remove(ghostRoot.children[0]);
    }

    solid.children.forEach((child) => {
      const clone = child.clone(true);
      clone.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.material = new THREE.MeshBasicMaterial({
          color: 0x00ffff,
          wireframe: true,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
      });
      ghostRoot.add(clone);
    });

    return () => {
      while (ghostRoot.children.length > 0) {
        ghostRoot.remove(ghostRoot.children[0]);
      }
    };
  }, []);

  useFrame(() => {
    if (!group.current || !api) return;
    const s = api.amount.current;
    group.current.position.set(
      homePos.x + dir.x * s,
      homePos.y + dir.y * s,
      homePos.z + dir.z * s,
    );
    group.current.rotation.set(
      homeRot.x + s * 0.8 * rotMult,
      homeRot.y + s * 1.2 * rotMult,
      homeRot.z + s * 0.5 * rotMult,
    );
    if (ghost.current) {
      ghost.current.position.copy(group.current.position);
      ghost.current.rotation.copy(group.current.rotation);
      ghost.current.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        const mat = mesh.material as THREE.MeshBasicMaterial | undefined;
        if (mat && "opacity" in mat) mat.opacity = s * 0.45;
      });
    }
  });

  return (
    <>
      <group ref={group} position={position} rotation={rotation} scale={scale}>
        {children}
      </group>
      <group ref={ghost} position={position} rotation={rotation} scale={scale} />
    </>
  );
}

/**
 * Holographic CGI cinema/DSLR — shatterable cutaway with sensor,
 * copper heat pipes, gears, iris, and coated glass stack.
 */
export function RealisticCamera() {
  const aperture = useRef<THREE.Group>(null);
  const gearA = useRef<THREE.Mesh>(null);
  const gearB = useRef<THREE.Mesh>(null);

  const mats = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({
        color: 0x111318,
        roughness: 0.35,
        metalness: 0.85,
      }),
      dark: new THREE.MeshStandardMaterial({
        color: 0x0a0c10,
        roughness: 0.2,
        metalness: 0.95,
      }),
      alloy: new THREE.MeshStandardMaterial({
        color: 0x808a99,
        roughness: 0.15,
        metalness: 0.95,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.92,
        opacity: 1,
        transparent: true,
        roughness: 0.05,
        ior: 1.55,
        reflectivity: 0.9,
        thickness: 0.4,
      }),
      coating: new THREE.MeshPhysicalMaterial({
        color: 0x00f3ff,
        transmission: 0.8,
        opacity: 0.85,
        transparent: true,
        roughness: 0.1,
        clearcoat: 1,
        thickness: 0.25,
      }),
      sensor: new THREE.MeshStandardMaterial({
        color: 0x052d3c,
        roughness: 0.2,
        metalness: 0.9,
        emissive: 0x00f3ff,
        emissiveIntensity: 0.65,
      }),
      gold: new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        roughness: 0.2,
        metalness: 0.95,
      }),
      copper: new THREE.MeshStandardMaterial({
        color: 0xb87333,
        roughness: 0.3,
        metalness: 0.9,
      }),
      red: new THREE.MeshStandardMaterial({
        color: 0xff0033,
        roughness: 0.2,
        metalness: 0.5,
        emissive: 0xff0033,
        emissiveIntensity: 0.35,
      }),
    }),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (aperture.current) aperture.current.rotation.z = t * 0.4;
    if (gearA.current) gearA.current.rotation.z = t * 0.65;
    if (gearB.current) gearB.current.rotation.z = -t * 0.85;
  });

  return (
    <group dispose={null}>
      <CameraPart shatter={[0, 0, -2.5]}>
        <mesh material={mats.body}>
          <boxGeometry args={[4.2, 2.8, 1.8]} />
        </mesh>
      </CameraPart>

      <CameraPart shatter={[-3.5, -0.5, 1]} position={[-1.8, -0.05, 0.6]}>
        <mesh material={mats.dark}>
          <boxGeometry args={[0.9, 2.7, 1.4]} />
        </mesh>
      </CameraPart>

      <CameraPart shatter={[0, 3.5, -1]} position={[0, 1.7, 0]} rotation={[0, Math.PI / 4, 0]}>
        <mesh material={mats.body}>
          <cylinderGeometry args={[1.2, 1.6, 0.8, 4]} />
        </mesh>
      </CameraPart>

      <CameraPart shatter={[2.5, 3, 0.5]} position={[1.4, 1.5, 0]}>
        <mesh material={mats.alloy}>
          <cylinderGeometry args={[0.35, 0.35, 0.25, 24]} />
        </mesh>
      </CameraPart>

      <CameraPart shatter={[-2, 3.2, 0.8]} position={[-1.1, 1.45, 0.2]}>
        <mesh material={mats.dark}>
          <cylinderGeometry args={[0.25, 0.25, 0.2, 24]} />
        </mesh>
      </CameraPart>

      <CameraPart shatter={[-3, 3, 1.5]} position={[-1.7, 1.4, 0.7]}>
        <mesh material={mats.alloy}>
          <cylinderGeometry args={[0.2, 0.2, 0.15, 20]} />
        </mesh>
      </CameraPart>

      <CameraPart shatter={[0, 4, 0]} position={[0, 2.15, 0]}>
        <mesh material={mats.alloy}>
          <boxGeometry args={[0.6, 0.12, 0.7]} />
        </mesh>
      </CameraPart>

      <CameraPart shatter={[0.5, -1, -4]} position={[0.2, -0.1, -0.92]}>
        <mesh material={mats.dark}>
          <boxGeometry args={[3, 2, 0.1]} />
        </mesh>
      </CameraPart>

      <CameraPart
        shatter={[0.5, -1, -4.5]}
        position={[0.2, -0.1, -0.98]}
        rotation={[0, Math.PI, 0]}
      >
        <mesh material={mats.sensor}>
          <planeGeometry args={[2.8, 1.8]} />
        </mesh>
      </CameraPart>

      <CameraPart shatter={[0, 2.5, -3.5]} position={[0, 1.4, -0.8]}>
        <mesh material={mats.dark}>
          <boxGeometry args={[0.8, 0.6, 0.6]} />
        </mesh>
      </CameraPart>

      <CameraPart
        shatter={[0, 0, 1.5]}
        position={[0, 0, 1]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <mesh material={mats.alloy}>
          <cylinderGeometry args={[1.3, 1.3, 0.2, 32]} />
        </mesh>
      </CameraPart>

      <CameraPart shatter={[0, 0, 2]} position={[0, 0, 1.12]}>
        <mesh material={mats.red}>
          <torusGeometry args={[1.32, 0.03, 16, 40]} />
        </mesh>
      </CameraPart>

      <CameraPart
        shatter={[0, 1.2, 3]}
        position={[0, 0, 1.55]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <mesh material={mats.dark}>
          <cylinderGeometry args={[1.38, 1.35, 0.9, 36]} />
        </mesh>
      </CameraPart>

      <CameraPart
        shatter={[0, -1.5, 4.5]}
        position={[0, 0, 2.35]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <mesh material={mats.body}>
          <cylinderGeometry args={[1.41, 1.41, 0.7, 36]} />
        </mesh>
      </CameraPart>

      <CameraPart
        shatter={[0, 1.8, 6]}
        position={[0, 0, 3.1]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <mesh material={mats.dark}>
          <cylinderGeometry args={[1.38, 1.42, 0.8, 36]} />
        </mesh>
      </CameraPart>

      <CameraPart
        shatter={[0, 0, 8]}
        position={[0, 0, 3.8]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <mesh material={mats.dark}>
          <cylinderGeometry args={[1.65, 1.45, 0.9, 36, 1, true]} />
        </mesh>
      </CameraPart>

      <CameraPart
        shatter={[0, 0, 7]}
        position={[0, 0, 3.4]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <mesh material={mats.coating}>
          <cylinderGeometry args={[1.3, 1.1, 0.25, 32]} />
        </mesh>
      </CameraPart>

      <CameraPart
        shatter={[1.5, 1.5, 5.2]}
        position={[0, 0, 2.7]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <mesh material={mats.glass}>
          <cylinderGeometry args={[1.1, 0.9, 0.3, 32]} />
        </mesh>
      </CameraPart>

      <CameraPart
        shatter={[-1.5, -1.2, 3.8]}
        position={[0, 0, 1.9]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <mesh material={mats.glass}>
          <cylinderGeometry args={[0.9, 1, 0.2, 32]} />
        </mesh>
      </CameraPart>

      <CameraPart
        shatter={[0, 0, 2.2]}
        position={[0, 0, 1.2]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <mesh material={mats.coating}>
          <cylinderGeometry args={[1, 1, 0.15, 32]} />
        </mesh>
      </CameraPart>

      <CameraPart shatter={[0, 0, -0.5]} position={[0, 0, 0.2]}>
        <mesh material={mats.sensor}>
          <boxGeometry args={[1.8, 1.4, 0.1]} />
        </mesh>
      </CameraPart>

      <CameraPart shatter={[0, -1.8, -0.2]} position={[0, 0, 0.12]}>
        <mesh material={mats.gold}>
          <boxGeometry args={[2.2, 1.8, 0.08]} />
        </mesh>
      </CameraPart>

      {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
        <CameraPart
          key={`pipe-${i}`}
          shatter={[i * 0.8, -2.5, -1.5]}
          position={[i * 0.22, 0, -0.1]}
        >
          <mesh material={mats.copper}>
            <cylinderGeometry args={[0.04, 0.04, 1.6, 12]} />
          </mesh>
        </CameraPart>
      ))}

      <CameraPart shatter={[0, 2.5, 4.2]} position={[0, 0, 2.1]} rotMult={2.5}>
        <group ref={aperture}>
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0]}
                rotation={[0, 0, a + 0.5]}
                material={mats.dark}
              >
                <boxGeometry args={[0.35, 0.08, 0.02]} />
              </mesh>
            );
          })}
        </group>
      </CameraPart>

      <CameraPart
        shatter={[-3.2, 2, 1.5]}
        position={[-0.8, 0.7, 0.7]}
        rotation={[Math.PI / 2, 0, 0]}
        rotMult={4}
      >
        <mesh ref={gearA} material={mats.gold}>
          <cylinderGeometry args={[0.6, 0.6, 0.08, 20]} />
        </mesh>
      </CameraPart>

      <CameraPart
        shatter={[3, -2.2, 1.8]}
        position={[0.8, -0.6, 0.8]}
        rotation={[Math.PI / 2, 0, 0]}
        rotMult={-3.5}
      >
        <mesh ref={gearB} material={mats.alloy}>
          <cylinderGeometry args={[0.4, 0.4, 0.08, 16]} />
        </mesh>
      </CameraPart>
    </group>
  );
}
