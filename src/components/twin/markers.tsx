import type {} from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import type { Group, Mesh, MeshStandardMaterial } from "three";

import type { CameraNode, SensorNode, Vec3 } from "@/data/types";
import { actorState } from "@/demo/scenario";
import { TWIN } from "./materials";

const statusColor = (s: CameraNode["status"]) =>
  s === "ONLINE" ? TWIN.accent : s === "DEGRADED" ? TWIN.warning : TWIN.neutral;

export function CameraMarker({
  node,
  selected,
  alert,
  onSelect,
}: {
  node: CameraNode;
  selected: boolean;
  alert: boolean;
  onSelect: (id: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const ring = useRef<Mesh>(null);
  const color = alert ? TWIN.critical : selected ? TWIN.accent : statusColor(node.status);

  useFrame(({ clock }) => {
    if (!ring.current || !(selected || alert)) return;
    const s = 1 + Math.sin(clock.elapsedTime * 2.4) * 0.16;
    ring.current.scale.set(s, s, s);
  });

  return (
    <group position={[node.position.x, node.position.y, node.position.z]}>
      <group
        rotation={[0, node.yaw, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(node.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh>
          <boxGeometry args={[0.42, 0.32, 0.62]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={selected || alert ? 0.55 : 0.15}
            metalness={0.4}
            roughness={0.5}
          />
        </mesh>
        <mesh position={[0, -0.05, 0.85]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.85, 1.6, 4, 1, true]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={selected || alert ? 0.2 : hovered ? 0.14 : 0.06}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.55, 0.68, 24]} />
          <meshBasicMaterial color={color} transparent opacity={selected || alert ? 0.7 : 0} />
        </mesh>
      </group>

      {(hovered || selected) && (
        <Html
          position={[0, 0.9, 0]}
          center
          distanceFactor={26}
          style={{ pointerEvents: "none" }}
        >
          <div className="whitespace-nowrap border border-border-strong bg-background/90 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-foreground">
            {node.id} · {node.status}
          </div>
        </Html>
      )}
    </group>
  );
}

export function SensorMarker({ node }: { node: SensorNode }) {
  const [hovered, setHovered] = useState(false);
  const color =
    node.state === "warning" ? TWIN.warning : node.state === "critical" ? TWIN.critical : TWIN.nominal;
  return (
    <group position={[node.position.x, node.position.y, node.position.z]}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>
      {hovered && (
        <Html position={[0, 0.7, 0]} center distanceFactor={26} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap border border-border-strong bg-background/90 px-1.5 py-0.5 font-mono text-[10px] tracking-wider">
            {node.id} · {node.kind} · {node.reading}
          </div>
        </Html>
      )}
    </group>
  );
}

export function IncidentMarker({
  position,
  severity,
  label,
  sublabel,
  active,
  onSelect,
}: {
  position: Vec3;
  severity: "critical" | "warning" | "nominal" | "info";
  label: string;
  sublabel: string;
  active: boolean;
  onSelect?: () => void;
}) {
  const ring = useRef<Mesh>(null);
  const beam = useRef<Mesh>(null);
  const color =
    severity === "critical" ? TWIN.critical : severity === "warning" ? TWIN.warning : TWIN.accent;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ring.current) {
      const p = (t % 2) / 2;
      const s = 0.8 + p * 2.4;
      ring.current.scale.set(s, s, s);
      const mat = ring.current.material as MeshStandardMaterial;
      mat.opacity = (1 - p) * (active ? 0.5 : 0.25);
    }
    if (beam.current) {
      const mat = beam.current.material as MeshStandardMaterial;
      mat.opacity = 0.12 + Math.sin(t * 2) * 0.05;
    }
  });

  return (
    <group
      position={[position.x, position.y, position.z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
      onPointerOver={() => onSelect && (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "auto")}
    >
      {/* incident point */}
      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.5, 0.6, 40]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} />
      </mesh>
      {/* pulsing radius */}
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.62, 0.7, 40]} />
        <meshStandardMaterial color={color} transparent opacity={0.35} emissive={color} />
      </mesh>
      {/* thin locator beam */}
      <mesh ref={beam} position={[0, 1.9, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 3.8, 8, 1, true]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      </mesh>
      {active && (
        <Html position={[0, 4.2, 0]} center distanceFactor={22} style={{ pointerEvents: "none" }}>
          <div className="min-w-[150px] border-l-2 border-l-critical border-y border-r border-border-strong bg-background/92 px-2 py-1">
            <div className="label-tech text-[12px] leading-tight text-critical">{label}</div>
            <div className="font-mono text-[10px] text-muted-foreground">{sublabel}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

export function Sightline({ from, to, color }: { from: Vec3; to: Vec3; color: string }) {
  return (
    <Line
      points={[
        [from.x, from.y, from.z],
        [to.x, to.y, to.z],
      ]}
      color={color}
      lineWidth={1.2}
      dashed
      dashSize={0.5}
      gapSize={0.35}
      transparent
      opacity={0.65}
    />
  );
}

/** Deterministic demo actors: the person and the backpack on Platform 2. */
export function DemoActors({
  startedAt,
  running,
  incident,
}: {
  startedAt: number | null;
  running: boolean;
  incident: Vec3;
}) {
  const person = useRef<Group>(null);
  const bag = useRef<Group>(null);

  useFrame(() => {
    const t = running && startedAt !== null ? (performance.now() - startedAt) / 1000 : 0;
    const s = actorState(t, running && startedAt !== null);
    if (person.current) {
      person.current.visible = s.personVisible;
      person.current.position.set(incident.x + s.personX, 1, incident.z + 1.1);
      person.current.scale.setScalar(Math.max(0.001, s.personOpacity));
    }
    if (bag.current) bag.current.visible = s.objectVisible;
  });

  return (
    <group>
      <group ref={person} visible={false}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <capsuleGeometry args={[0.24, 0.9, 4, 10]} />
          <meshStandardMaterial color={TWIN.person} roughness={0.7} />
        </mesh>
      </group>
      <group ref={bag} position={[incident.x, incident.y + 0.18, incident.z]}>
        <mesh castShadow>
          <boxGeometry args={[0.34, 0.46, 0.26]} />
          <meshStandardMaterial color={TWIN.object} roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}
