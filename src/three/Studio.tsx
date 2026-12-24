"use client";

import { ContactShadows, Environment, Lightformer, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { Canvas, invalidate, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { onRequestDraw } from "./playhead";

onRequestDraw(() => invalidate());

export type StudioTone = "dark" | "light";

/**
 * Khronos Neutral without its toe. The toe subtracts light from dark values,
 * which turns a black robot into a flat silhouette. Highlights still roll off.
 */
const PASS = "vec3 CustomToneMapping( vec3 color ) { return color; }";
if (THREE.ShaderChunk.tonemapping_pars_fragment.includes(PASS)) {
  THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
    PASS,
    `vec3 CustomToneMapping( vec3 color ) {
      color *= toneMappingExposure;
      float peak = max( color.r, max( color.g, color.b ) );
      if ( peak < 0.76 ) return color;
      float newPeak = 1. - 0.0576 / ( peak - 0.52 );
      color *= newPeak / peak;
      return mix( color, vec3( newPeak ), 1. - 1. / ( 0.15 * ( peak - newPeak ) + 1. ) );
    }`,
  );
}

/**
 * Studio lighting rendered once into a small cube map, so no HDR download.
 * Broad graded panels keep flat black plates from going featureless;
 * narrow strips draw the edges.
 */
function Softboxes() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#232322"]} />
      <Lightformer form="rect" intensity={1.6} position={[0, 7, 0]} rotation-x={Math.PI / 2} scale={[14, 14, 1]} color="#f4f1ea" />
      <Lightformer form="rect" intensity={7} position={[0, 5.5, 1.5]} rotation-x={Math.PI / 2} scale={[7, 1.6, 1]} color="#fff4e0" />
      <Lightformer form="circle" intensity={3.2} position={[8, 2.5, 4]} target={[0, 1, 0]} scale={8} color="#f7f4ee" />
      <Lightformer form="circle" intensity={2.4} position={[-4, 2.2, 8]} target={[0, 1, 0]} scale={7} color="#eceef0" />
      <Lightformer form="rect" intensity={7} position={[-7, 2.4, 1]} target={[0, 1, 0]} scale={[5, 0.8, 1]} color="#eef2ff" />
      <Lightformer form="rect" intensity={8} position={[3, 2.2, -7]} target={[0, 1, 0]} scale={[9, 0.7, 1]} color="#ffeccb" />
    </Environment>
  );
}

/** Stops drawing while the canvas is off screen or the tab is hidden. */
function PauseOffscreen({ onChange }: { onChange: (visible: boolean) => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => onChange(e.isIntersecting), { rootMargin: "80px" });
    io.observe(gl.domElement);
    return () => io.disconnect();
  }, [gl, onChange]);
  return null;
}

/** Soft contact shadow, redrawn with the scene so it follows moving parts. */
function Ground({ y, scale, opacity }: { y: number; scale: number; opacity: number }) {
  return <ContactShadows position={[0, y, 0]} scale={scale} resolution={256} blur={2.4} far={3.2} opacity={opacity} color="#0a0906" />;
}

/** Zooms out on narrow canvases so the whole mechanism stays in view. */
function Fit({ aspect, scale }: { aspect: number; scale: number }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- three.js cameras are mutable by design
    camera.zoom = scale * Math.min(1, size.width / size.height / aspect);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, aspect, scale, invalidate]);
  return null;
}

export type StudioProps = {
  children: ReactNode;
  tone?: StudioTone;
  /** Camera position and look-at target. */
  camera?: [number, number, number];
  target?: [number, number, number];
  fov?: number;
  orbit?: boolean;
  zoom?: boolean;
  /** Aspect ratio below which the camera zooms out. 0 leaves the camera alone. */
  fit?: number;
  /** Share of the frame the model takes. Below 1 leaves room for labels. */
  scale?: number;
  shadowY?: number;
  shadowScale?: number;
  className?: string;
  label: string;
  onReady?: () => void;
};

export function Studio({
  children,
  tone = "dark",
  camera = [6, 4, 7],
  target = [0, 0, 0],
  fov = 24,
  orbit = false,
  zoom = false,
  fit = 1.3,
  scale = 1,
  shadowY = 0,
  shadowScale = 12,
  className,
  label,
  onReady,
}: StudioProps) {
  const [visible, setVisible] = useState(true);
  const [dpr, setDpr] = useState(1.5);
  const cap = useRef(1.75);
  return (
    <div className={className} role="img" aria-label={label}>
      <Canvas
        frameloop={visible ? "demand" : "never"}
        dpr={dpr}
        camera={{ position: camera, fov, near: 0.1, far: 80 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.CustomToneMapping, toneMappingExposure: tone === "dark" ? 1.15 : 1.0 }}
        onCreated={({ gl, camera: cam, invalidate }) => {
          cap.current = Math.min(window.devicePixelRatio, matchMedia("(pointer: coarse)").matches ? 1.5 : 1.75);
          setDpr(cap.current);
          cam.lookAt(...target);
          gl.domElement.setAttribute("aria-hidden", "true");
          invalidate();
          onReady?.();
        }}
      >
        <PauseOffscreen onChange={setVisible} />
        <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.25))} />
        {fit > 0 && <Fit aspect={fit} scale={scale} />}
        <Softboxes />
        <directionalLight position={[4, 8, 5]} intensity={tone === "dark" ? 1.1 : 1.6} />
        {children}
        <Suspense fallback={null}>
          <Ground y={shadowY} scale={shadowScale} opacity={tone === "dark" ? 0.85 : 0.55} />
        </Suspense>
        {orbit && (
          <OrbitControls target={target} enablePan={false} enableZoom={zoom} minDistance={4} maxDistance={18} minPolarAngle={0.25} maxPolarAngle={1.54} makeDefault />
        )}
      </Canvas>
    </div>
  );
}
