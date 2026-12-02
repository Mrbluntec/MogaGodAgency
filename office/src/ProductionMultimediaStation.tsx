import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useProductionStatus } from "./useProductionStatus";
import { ENGINE_COLOR, ENGINE_LABEL, STATION_HEX } from "./productionStatus";

interface Props {
  /** Posición de la isla en la planta isométrica */
  position?: [number, number, number];
  /** Punto de salida hacia Producción Audiovisual */
  exitTo?: [number, number, number];
}

/**
 * Estación de Producción Multimedia por IA.
 * Isla de render con doble monitor, rack con LEDs y figura con camiseta magenta (#a855f7).
 * El badge frontal muestra el motor activo por WebSocket: no hay estado genérico.
 */
export function ProductionMultimediaStation({ position = [0, 0, 0], exitTo = [6, 0, 2] }: Props) {
  const status = useProductionStatus();
  const accent = ENGINE_COLOR[status.engine];
  const leds = useRef<THREE.Mesh[]>([]);
  const strip = useRef<THREE.Mesh>(null);

  const rackLeds = useMemo(() => Array.from({ length: 8 }), []);
  const exitDir = useMemo(() => {
    const [x, , z] = exitTo;
    const len = Math.hypot(x, z);
    return { angle: Math.atan2(x, z), len };
  }, [exitTo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const active = status.engine !== "idle";
    leds.current.forEach((m, i) => {
      if (!m) return;
      const phase = active ? (t * 2 + i * 0.35) % 1 : 0.15;
      m.scale.setScalar(active ? 0.9 + Math.sin(phase * Math.PI * 2) * 0.25 : 0.8);
      (m.material as any).opacity = active ? 0.55 + 0.45 * Math.abs(Math.sin(phase * Math.PI)) : 0.25;
    });
    if (strip.current) {
      (strip.current.material as any).opacity = active ? 0.35 + 0.25 * Math.abs(Math.sin(t * 3)) : 0.12;
    }
  });

  return (
    <group position={position}>
      {/* Isla de render */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[6, 0.6, 4]} />
        <meshStandardMaterial color="#141821" roughness={0.7} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[5.6, 0.04, 3.6]} />
        <meshStandardMaterial color="#0b0e14" roughness={0.9} />
      </mesh>

      {/* Doble monitor panorámico */}
      <group position={[0, 1.35, -0.9]}>
        {[-1.15, 1.15].map((x) => (
          <group key={x} position={[x, 0, 0]} rotation={[0, x < 0 ? 0.16 : -0.16, 0]}>
            <mesh>
              <boxGeometry args={[2.1, 1.15, 0.06]} />
              <meshStandardMaterial color="#1b1f27" roughness={0.5} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[1.98, 1.03]} />
              <meshStandardMaterial color={status.engine === "idle" ? "#111827" : "#160f26"} emissive={accent} emissiveIntensity={status.engine === "idle" ? 0.05 : 0.45} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Rack de render con LEDs */}
      <group position={[-2.1, 1.15, 0.9]}>
        <mesh>
          <boxGeometry args={[0.9, 1.6, 0.7]} />
          <meshStandardMaterial color="#0f1218" roughness={0.6} metalness={0.5} />
        </mesh>
        {rackLeds.map((_, i) => (
          <mesh key={i} ref={(el) => { if (el) leds.current[i] = el as THREE.Mesh; }} position={[0.31, 0.62 - i * 0.17, 0.2]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} transparent opacity={0.6} />
          </mesh>
        ))}
      </group>

      {/* Figura con camiseta magenta */}
      <group position={[1.9, 0.62, 1.1]}>
        <mesh position={[0, 0.42, 0]}>
          <capsuleGeometry args={[0.16, 0.42, 6, 12]} />
          <meshStandardMaterial color="#2b2f38" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <capsuleGeometry args={[0.21, 0.26, 6, 12]} />
          <meshStandardMaterial color={STATION_HEX} roughness={0.75} emissive={STATION_HEX} emissiveIntensity={0.18} />
        </mesh>
        <mesh position={[0, 1.06, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#c9a27a" roughness={0.9} />
        </mesh>
      </group>

      {/* Línea de flujo en el piso hacia Producción Audiovisual */}
      <mesh ref={strip} rotation={[-Math.PI / 2, 0, exitDir.angle]} position={[Math.sin(exitDir.angle) * exitDir.len / 2, 0.015, Math.cos(exitDir.angle) * exitDir.len / 2]}>
        <planeGeometry args={[0.16, exitDir.len]} />
        <meshBasicMaterial color={accent} transparent opacity={0.18} />
      </mesh>

      {/* Badge de estado real */}
      <Html position={[0, 2.35, 0.4]} center distanceFactor={9} occlude={false}>
        <div style={{
          background: "rgba(10,12,18,0.92)",
          border: `1px solid ${accent}`,
          borderRadius: 10,
          padding: "8px 12px",
          fontFamily: "ui-sans-serif, system-ui",
          color: "#e5e7eb",
          minWidth: 220,
          boxShadow: `0 0 18px ${accent}55`,
        }}>
          <div style={{ fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase", color: accent }}>
            Producción Multimedia · {ENGINE_LABEL[status.engine]}
          </div>
          <div style={{ fontSize: 13, marginTop: 4 }}>
            {status.engine === "idle" ? "Sin generación activa" : status.text || "Trabajando…"}
          </div>
          {status.scene && (
            <div style={{ fontSize: 10, opacity: 0.65, marginTop: 2 }}>Escena {status.scene}</div>
          )}
        </div>
      </Html>
    </group>
  );
}
