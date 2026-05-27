"use client";

import { useRef, useMemo, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, Html } from "@react-three/drei";
import * as THREE from "three";
import { useStore } from "@/stores/useStore";
import type { SatellitePosition } from "@/types/satellite";

const EARTH_RADIUS = 2;
const SCALE = EARTH_RADIUS / 6371;

function latLonToVector3(lat: number, lon: number, alt: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const r = EARTH_RADIUS + alt * SCALE;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

function Earth() {
  const meshRef = useRef<THREE.Mesh>(null);
  const atmosphereRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.02;
    }
  });

  const earthTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) return new THREE.CanvasTexture(canvas);

    ctx.fillStyle = "#0a1628";
    ctx.fillRect(0, 0, 2048, 1024);

    const continents = [
      { x: 900, y: 200, w: 200, h: 300, name: "europe" },
      { x: 850, y: 350, w: 350, h: 350, name: "africa" },
      { x: 300, y: 200, w: 250, h: 350, name: "namerica" },
      { x: 350, y: 500, w: 150, h: 250, name: "samerica" },
      { x: 1200, y: 200, w: 500, h: 350, name: "asia" },
      { x: 1500, y: 550, w: 200, h: 150, name: "australia" },
    ];

    continents.forEach((c) => {
      ctx.fillStyle = "#0d2847";
      ctx.beginPath();
      ctx.ellipse(c.x + c.w / 2, c.y + c.h / 2, c.w / 2, c.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();

      const grad = ctx.createRadialGradient(
        c.x + c.w / 2, c.y + c.h / 2, 0,
        c.x + c.w / 2, c.y + c.h / 2, c.w / 2
      );
      grad.addColorStop(0, "rgba(0, 240, 255, 0.15)");
      grad.addColorStop(1, "rgba(0, 240, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fill();
    });

    const gridColor = "rgba(0, 240, 255, 0.06)";
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 36; i++) {
      ctx.beginPath();
      ctx.moveTo((i / 36) * 2048, 0);
      ctx.lineTo((i / 36) * 2048, 1024);
      ctx.stroke();
    }
    for (let i = 0; i <= 18; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (i / 18) * 1024);
      ctx.lineTo(2048, (i / 18) * 1024);
      ctx.stroke();
    }

    const cityLights = [
      [300, 250], [320, 270], [340, 260], [280, 300],
      [920, 230], [940, 250], [960, 220], [900, 260],
      [1250, 240], [1300, 260], [1350, 250], [1280, 300],
      [1400, 280], [1420, 300], [1380, 320],
      [350, 520], [370, 540], [360, 560],
      [870, 400], [890, 420],
      [1520, 570], [1540, 560],
    ];
    cityLights.forEach(([cx, cy]) => {
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 15);
      glow.addColorStop(0, "rgba(255, 200, 50, 0.4)");
      glow.addColorStop(0.5, "rgba(255, 150, 30, 0.1)");
      glow.addColorStop(1, "rgba(255, 100, 0, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 15, cy - 15, 30, 30);
    });

    return new THREE.CanvasTexture(canvas);
  }, []);

  return (
    <group>
      <mesh ref={meshRef}>
        <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
        <meshStandardMaterial
          map={earthTexture}
          roughness={0.8}
          metalness={0.2}
        />
      </mesh>
      <mesh ref={atmosphereRef} scale={1.015}>
        <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
        <meshBasicMaterial
          color="#00f0ff"
          transparent
          opacity={0.04}
          side={THREE.BackSide}
        />
      </mesh>
      <mesh scale={1.06}>
        <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
        <meshBasicMaterial
          color="#00a8ff"
          transparent
          opacity={0.02}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

function SatellitePoints({
  satellites,
}: {
  satellites: SatellitePosition[];
}) {
  const { setSelectedSatellite, categoryFilter } = useStore();
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, satelliteData } = useMemo(() => {
    const pos: number[] = [];
    const col: number[] = [];
    const data: SatellitePosition[] = [];

    satellites.forEach((sat) => {
      const vec = latLonToVector3(sat.lat, sat.lon, sat.alt);
      pos.push(vec.x, vec.y, vec.z);

      if (sat.name.includes("STARLINK")) {
        col.push(0, 0.94, 1);
      } else if (sat.object_type === "DEB" || sat.object_type === "R/B") {
        col.push(1, 0.2, 0.33);
      } else if (sat.group === "gps") {
        col.push(0, 1, 0.53);
      } else if (sat.group === "weather") {
        col.push(1, 0.8, 0);
      } else if (sat.group === "military") {
        col.push(1, 0.4, 0.1);
      } else {
        col.push(0, 0.53, 1);
      }
      data.push(sat);
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));

    return { geometry: geo, satelliteData: data };
  }, [satellites]);

  const starlinkLines = useMemo(() => {
    if (categoryFilter !== "starlink") return null;
    const starlinkSats = satellites.filter((s) =>
      s.name.includes("STARLINK")
    );
    if (starlinkSats.length < 2) return null;

    const linePoints: THREE.Vector3[] = [];
    const sorted = [...starlinkSats].sort((a, b) => a.lon - b.lon);
    for (let i = 0; i < Math.min(sorted.length - 1, 200); i++) {
      const v1 = latLonToVector3(sorted[i].lat, sorted[i].lon, sorted[i].alt);
      const v2 = latLonToVector3(
        sorted[i + 1].lat,
        sorted[i + 1].lon,
        sorted[i + 1].alt
      );
      const dist = v1.distanceTo(v2);
      if (dist < 1.5) {
        linePoints.push(v1, v2);
      }
    }

    if (linePoints.length === 0) return null;
    const geo = new THREE.BufferGeometry().setFromPoints(linePoints);
    return geo;
  }, [satellites, categoryFilter]);

  const handleClick = useCallback(
    (e: { intersections?: THREE.Intersection[] }) => {
      if (e.intersections && e.intersections.length > 0) {
        const idx = e.intersections[0].index;
        if (idx !== undefined && satelliteData[idx]) {
          setSelectedSatellite(satelliteData[idx]);
        }
      }
    },
    [satelliteData, setSelectedSatellite]
  );

  if (satellites.length === 0) return null;

  return (
    <group>
      <points ref={pointsRef} geometry={geometry} onClick={handleClick}>
        <pointsMaterial
          size={0.02}
          vertexColors
          transparent
          opacity={0.9}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
      {starlinkLines && (
        <lineSegments geometry={starlinkLines}>
          <lineBasicMaterial
            color="#00f0ff"
            transparent
            opacity={0.15}
          />
        </lineSegments>
      )}
    </group>
  );
}

function CollisionMarkers() {
  const { collisionAlerts } = useStore();

  return (
    <group>
      {collisionAlerts.map((alert, i) => (
        <group key={i}>
          <Html position={[0, EARTH_RADIUS + 1, 0]} center>
            <div className="glass-panel px-2 py-1 text-[10px] font-mono text-neon-red whitespace-nowrap animate-pulse">
              CONJUNCTION: {alert.sat1.name} / {alert.sat2.name} ({alert.distance_km.toFixed(1)}km)
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}

function CameraController() {
  const { isPovMode, selectedSatellite } = useStore();
  const { camera } = useThree();

  useFrame(() => {
    if (isPovMode && selectedSatellite) {
      const target = latLonToVector3(
        selectedSatellite.lat,
        selectedSatellite.lon,
        selectedSatellite.alt
      );
      camera.position.lerp(target, 0.02);
      const earthCenter = new THREE.Vector3(0, 0, 0);
      camera.lookAt(earthCenter);
    }
  });

  return null;
}

export default function GlobeScene() {
  const { satellites, isLoaded } = useStore();

  if (!isLoaded) return null;

  return (
    <div className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "#0a0a0f" }}
      >
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 3, 5]} intensity={0.8} />
        <pointLight position={[-5, -3, -5]} intensity={0.2} color="#0088ff" />

        <Stars
          radius={100}
          depth={50}
          count={5000}
          factor={4}
          saturation={0}
          fade
        />

        <Earth />
        <SatellitePoints satellites={satellites} />
        <CollisionMarkers />
        <CameraController />

        <OrbitControls
          enablePan={false}
          minDistance={3}
          maxDistance={20}
          rotateSpeed={0.5}
          zoomSpeed={0.8}
          enableDamping
          dampingFactor={0.05}
        />
      </Canvas>
    </div>
  );
}
