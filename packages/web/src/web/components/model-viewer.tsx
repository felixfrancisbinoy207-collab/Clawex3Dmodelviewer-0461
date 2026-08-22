import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import {
  ArcballControls,
  Center,
  ContactShadows,
  Environment,
  Html,
  useProgress,
} from "@react-three/drei";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import * as THREE from "three";

const MODEL_URL = "/models/clawex-hand-assembled.stl";

function HandMesh({ wireframe, spin }: { wireframe: boolean; spin: boolean }) {
  const geometry = useLoader(STLLoader, MODEL_URL);
  const group = useRef<THREE.Group>(null);

  const prepared = useMemo(() => {
    const geo = geometry.clone();
    geo.computeVertexNormals();
    geo.center();
    return geo;
  }, [geometry]);

  const scale = useMemo(() => {
    prepared.computeBoundingSphere();
    const radius = prepared.boundingSphere?.radius ?? 1;
    return 1.75 / radius;
  }, [prepared]);

  useFrame((_, delta) => {
    if (spin && group.current) group.current.rotation.z += delta * 0.35;
  });

  return (
    <Center>
      <group ref={group}>
        <mesh geometry={prepared} scale={scale} castShadow receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <meshStandardMaterial color="#cfd6d2" metalness={0.55} roughness={0.35} wireframe={wireframe} />
        </mesh>
      </group>
    </Center>
  );
}

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[#6fbe4e]" />
        <span className="text-[11px] uppercase tracking-[0.22em] text-white/45">
          {Math.round(progress)}%
        </span>
      </div>
    </Html>
  );
}

function ControlButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid h-9 w-9 place-items-center rounded-full border backdrop-blur-md transition-colors ${
        active
          ? "border-[#6fbe4e]/60 bg-[#3d8b2f]/25 text-[#a9e58c]"
          : "border-white/12 bg-white/[0.03] text-white/55 hover:border-[#6fbe4e]/40 hover:bg-[#3d8b2f]/15 hover:text-[#a9e58c]"
      }`}
    >
      {children}
    </button>
  );
}

export function ModelViewer() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [touched, setTouched] = useState(false);
  const [ready, setReady] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 50);
    return () => clearTimeout(t);
  }, []);

  const spinning = autoRotate && !touched;

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#0a0d0c]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 45%, #16211c 0%, #0d1211 45%, #080a09 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div
        className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
      >
        <Canvas
          key={resetKey}
          shadows
          dpr={[1, 2]}
          camera={{ position: [2.4, 1.7, 3.0], fov: 40, near: 0.1, far: 100 }}
          onPointerDown={() => setTouched(true)}
          onWheel={() => setTouched(true)}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        >
          <ambientLight intensity={0.35} />
          <directionalLight position={[4, 6, 4]} intensity={2.1} castShadow shadow-mapSize={[2048, 2048]} />
          <directionalLight position={[-5, 2, -3]} intensity={0.7} color="#8fd67a" />
          <directionalLight position={[0, -4, 2]} intensity={0.35} color="#7aa0ff" />

          <Suspense fallback={<Loader />}>
            <HandMesh wireframe={wireframe} spin={spinning} />
            <Environment preset="city" environmentIntensity={0.5} />
            <ContactShadows
              position={[0, -1.35, 0]}
              opacity={0.35}
              scale={9}
              blur={2.6}
              far={4}
              color="#000000"
            />
          </Suspense>

          {/* Arcball = free rotation on all three axes, including roll */}
          <ArcballControls
            ref={controlsRef}
            makeDefault
            enablePan
            enableZoom
            enableRotate
            enableAnimations
            dampingFactor={12}
            minDistance={0.8}
            maxDistance={20}
          />
        </Canvas>
      </div>

      <img
        src="/images/clawex-logo.png"
        alt="Clawex"
        className={`pointer-events-none absolute left-6 top-5 w-[110px] transition-all duration-700 md:left-9 md:top-7 md:w-[150px] ${
          ready ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
        }`}
        style={{ filter: "drop-shadow(0 6px 24px rgba(0,0,0,0.55))" }}
      />

      <div
        className={`pointer-events-none absolute bottom-7 left-1/2 -translate-x-1/2 text-center transition-opacity duration-700 ${
          ready && !touched ? "opacity-100" : "opacity-0"
        }`}
      >
        <p className="text-[10.5px] uppercase tracking-[0.28em] text-white/40 md:text-[11.5px]">
          drag to spin any axis · scroll to zoom · right-drag to pan
        </p>
      </div>

      <div className="absolute bottom-6 right-6 flex items-center gap-2 md:bottom-8 md:right-9">
        <ControlButton
          label="Toggle auto-rotate"
          active={spinning}
          onClick={() => {
            if (touched) {
              setTouched(false);
              setAutoRotate(true);
            } else {
              setAutoRotate((v) => !v);
            }
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M21 12a9 9 0 1 1-3.2-6.9" />
            <path d="M21 3v5h-5" />
          </svg>
        </ControlButton>
        <ControlButton label="Toggle wireframe" active={wireframe} onClick={() => setWireframe((v) => !v)}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M12 2.5 21 7v10l-9 4.5L3 17V7z" />
            <path d="M3 7l9 4.5L21 7M12 11.5v10" />
          </svg>
        </ControlButton>
        <ControlButton
          label="Reset view"
          onClick={() => {
            controlsRef.current?.reset?.();
            setResetKey((k) => k + 1);
            setTouched(false);
            setAutoRotate(true);
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
            <path d="M3 9V4h5M21 15v5h-5" />
            <rect x="8" y="8" width="8" height="8" rx="1.5" />
          </svg>
        </ControlButton>
      </div>
    </div>
  );
}
