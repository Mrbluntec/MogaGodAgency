import { useMemo } from "react";
import { Text } from "@react-three/drei";
import { CENTER, DEPARTMENTS, FLOOR, type Department } from "./departments";
import { useProductionStatus } from "./useProductionStatus";
import { ENGINE_COLOR, ENGINE_LABEL } from "./productionStatus";

const WALL_H = 3.2;

function Figure({ color, offset = 0 }: { color: string; offset?: number }) {
  return (
    <group position={[offset, 0, 0]}>
      <mesh position={[0, 0.28, 0]}>
        <capsuleGeometry args={[0.11, 0.34, 6, 10]} />
        <meshStandardMaterial color="#2b2f38" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <capsuleGeometry args={[0.15, 0.2, 6, 10]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.11, 14, 14]} />
        <meshStandardMaterial color="#c9a27a" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Station({ d, live }: { d: Department; live: { engine: string; text: string } }) {
  const active = Boolean(d.live) && live.engine !== "idle";
  return (
    <group position={[d.x, 0, d.z]}>
      {/* escritorio */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.08, 1.6]} />
        <meshStandardMaterial color="#f4f2ea" roughness={0.8} />
      </mesh>
      {/* monitor doble */}
      <mesh position={[0, 0.72, -0.55]} rotation={[0, 0, 0]}>
        <boxGeometry args={[2.4, 0.86, 0.05]} />
        <meshStandardMaterial color="#232833" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.72, -0.52]}>
        <planeGeometry args={[2.26, 0.74]} />
        <meshStandardMaterial
          color={active ? "#170f26" : "#12161f"}
          emissive={active ? (ENGINE_COLOR[live.engine as keyof typeof ENGINE_COLOR] ?? d.color) : d.color}
          emissiveIntensity={active ? 0.55 : 0.08}
        />
      </mesh>
      {/* agentes */}
      {d.agents.slice(0, 4).map((a, i, arr) => (
        <Figure key={a} color={d.color} offset={(i - (arr.length - 1) / 2) * 0.55} />
      ))}
      {/* etiqueta */}
      <Text position={[0, 1.55, 0.55]} fontSize={0.26} color="#1b1f27" anchorX="center" anchorY="middle">
        {d.short}
      </Text>
      {active && (
        <Text position={[0, 1.85, 0.55]} fontSize={0.18} color={d.color} anchorX="center" anchorY="middle">
          {`${ENGINE_LABEL[live.engine as keyof typeof ENGINE_LABEL] ?? live.engine} · ${live.text || "trabajando…"}`}
        </Text>
      )}
    </group>
  );
}

/**
 * Planta completa: suelo, paredes, divisiones de cristal, racks, mesa de reunión, holograma de Moga
 * y una estación por departamento con sus agentes. Geometría gobernada por Diseño 3D; estado por
 * Producción Multimedia.
 */
export function OfficeFloor() {
  const live = useProductionStatus();
  const stations = useMemo(() => DEPARTMENTS, []);

  return (
    <group>
      {/* suelo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[FLOOR.width, FLOOR.depth]} />
        <meshStandardMaterial color="#e9e6dd" roughness={0.95} />
      </mesh>

      {/* paredes traseras */}
      <mesh position={[FLOOR.width / 2, WALL_H / 2, 0]}>
        <boxGeometry args={[0.14, WALL_H, FLOOR.depth]} />
        <meshStandardMaterial color="#f1efe8" roughness={0.9} />
      </mesh>
      <mesh position={[0, WALL_H / 2, FLOOR.depth / 2]}>
        <boxGeometry args={[FLOOR.width, WALL_H, 0.14]} />
        <meshStandardMaterial color="#eceadf" roughness={0.9} />
      </mesh>

      {/* mesa de reunión */}
      <mesh position={[CENTER.x, 0.45, CENTER.z]} castShadow>
        <boxGeometry args={[7, 0.16, 3.2]} />
        <meshStandardMaterial color="#cbb79a" roughness={0.7} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <group key={i} position={[CENTER.x + Math.cos(a) * 4.6, 0, CENTER.z + Math.sin(a) * 2.4]}>
            <Figure color="#8b93a7" />
          </group>
        );
      })}

      {/* racks */}
      {[[2.5, 9.5], [27, 9.5]].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 1.2, z]} castShadow>
          <boxGeometry args={[1.6, 2.4, 1.2]} />
          <meshStandardMaterial color="#20242c" roughness={0.55} metalness={0.45} />
        </mesh>
      ))}

      {/* holograma de Moga */}
      <pointLight position={[CENTER.x, 1.6, CENTER.z + 4.6]} color="#8ce3ee" intensity={14} distance={9} />
      <mesh position={[CENTER.x, 1.35, CENTER.z + 4.6]}>
        <sphereGeometry args={[0.34, 24, 24]} />
        <meshStandardMaterial color="#9beaf3" emissive="#7fd8e4" emissiveIntensity={1.6} transparent opacity={0.92} />
      </mesh>

      {stations.map((d) => (
        <Station key={d.slug} d={d} live={live} />
      ))}
    </group>
  );
}
