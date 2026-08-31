import type {} from "@react-three/fiber";
import { useMemo } from "react";

import { WORLD } from "@/data/station";
import type { FloorId } from "@/data/types";
import { TWIN } from "./materials";

interface Props {
  floor: FloorId;
}

/**
 * Procedural representative metro station.
 *
 * Replaceable: render a real model here (`useGLTF('/models/station.glb')`)
 * without touching markers, camera rig or application state — marker
 * positions live in `src/data/station.ts`, not in this geometry.
 */
export function StationModel({ floor }: Props) {
  const concourseVisible = floor === "concourse";
  const columns = useMemo(() => range(-27, 27, 9), []);
  const psdSegments = useMemo(() => range(-27, 27, 6), []);

  return (
    <group>
      {/* ---------------- Track level ---------------- */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[74, 0.1, 42]} />
        <meshStandardMaterial color={TWIN.base} roughness={0.95} />
      </mesh>

      {[WORLD.track1Z, WORLD.track2Z].map((z) => (
        <group key={`track-${z}`}>
          <mesh position={[0, 0.06, z]} receiveShadow>
            <boxGeometry args={[64, 0.12, 4]} />
            <meshStandardMaterial color={TWIN.trackBed} roughness={1} />
          </mesh>
          {[-0.75, 0.75].map((o) => (
            <mesh key={o} position={[0, 0.22, z + o]} castShadow>
              <boxGeometry args={[64, 0.16, 0.14]} />
              <meshStandardMaterial color={TWIN.rail} metalness={0.75} roughness={0.35} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ---------------- Platforms ---------------- */}
      {[WORLD.platform1Z, WORLD.platform2Z].map((z) => (
        <group key={`plat-${z}`}>
          <mesh position={[0, 0.5, z]} receiveShadow castShadow>
            <boxGeometry args={[60, 1, 8]} />
            <meshStandardMaterial color={TWIN.slab} roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.005, z]} receiveShadow>
            <boxGeometry args={[60, 0.02, 8]} />
            <meshStandardMaterial color={TWIN.platformTop} roughness={0.75} />
          </mesh>
          {/* tactile edge strip */}
          <mesh position={[0, 1.02, z + (z > 0 ? -3.6 : 3.6)]}>
            <boxGeometry args={[60, 0.02, 0.5]} />
            <meshStandardMaterial color={TWIN.tactile} roughness={0.8} />
          </mesh>
          {/* platform back wall */}
          <mesh position={[0, 2.6, z + (z > 0 ? 4 : -4)]} receiveShadow>
            <boxGeometry args={[60, 5.2, 0.3]} />
            <meshStandardMaterial color={TWIN.wall} roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* ---------------- Platform screen doors ---------------- */}
      {[WORLD.platform1Z, WORLD.platform2Z].map((z) =>
        psdSegments.map((x) => {
          const edge = z > 0 ? z - 4 : z + 4;
          return (
            <group key={`psd-${z}-${x}`} position={[x, 1, edge]}>
              <mesh position={[0, 1.2, 0]}>
                <boxGeometry args={[5.4, 2.4, 0.12]} />
                <meshStandardMaterial
                  color={TWIN.psd}
                  transparent
                  opacity={0.16}
                  roughness={0.15}
                  metalness={0.1}
                />
              </mesh>
              <mesh position={[2.75, 1.2, 0]}>
                <boxGeometry args={[0.16, 2.4, 0.2]} />
                <meshStandardMaterial color={TWIN.metal} metalness={0.6} roughness={0.4} />
              </mesh>
              <mesh position={[0, 2.45, 0]}>
                <boxGeometry args={[5.6, 0.14, 0.24]} />
                <meshStandardMaterial color={TWIN.metal} metalness={0.5} roughness={0.5} />
              </mesh>
            </group>
          );
        }),
      )}

      {/* ---------------- Train at Platform 2 ---------------- */}
      <group position={[-4, 0, WORLD.track2Z]}>
        {[-18, -9, 0, 9].map((x) => (
          <group key={`car-${x}`} position={[x, 0, 0]}>
            <mesh position={[0, 2, 0]} castShadow>
              <boxGeometry args={[8.4, 3.2, 3]} />
              <meshStandardMaterial color={TWIN.train} metalness={0.35} roughness={0.5} />
            </mesh>
            <mesh position={[0, 2.55, 0]}>
              <boxGeometry args={[8.42, 0.9, 3.02]} />
              <meshStandardMaterial color={TWIN.trainGlass} roughness={0.25} metalness={0.2} />
            </mesh>
            <mesh position={[0, 1.35, 0]}>
              <boxGeometry args={[8.44, 0.1, 3.04]} />
              <meshStandardMaterial color={TWIN.trainBand} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.55, 0]}>
              <boxGeometry args={[8, 0.5, 2.4]} />
              <meshStandardMaterial color={TWIN.base} roughness={0.9} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ---------------- Structural columns ---------------- */}
      {columns.map((x) =>
        [-8.5, 8.5].map((z) => (
          <mesh key={`col-${x}-${z}`} position={[x, 3.6, z]} castShadow>
            <boxGeometry args={[0.7, 5.2, 0.7]} />
            <meshStandardMaterial color={TWIN.column} roughness={0.8} metalness={0.15} />
          </mesh>
        )),
      )}

      {/* ---------------- Concourse mezzanine ---------------- */}
      <group visible={true}>
        {[-1, 1].map((s) => (
          <mesh
            key={`mez-${s}`}
            position={[s * 20, WORLD.concourseY, 0]}
            receiveShadow
            castShadow
          >
            <boxGeometry args={[20, 0.5, 34]} />
            <meshStandardMaterial
              color={TWIN.mezzanine}
              roughness={0.9}
              transparent
              opacity={concourseVisible ? 1 : 0.28}
            />
          </mesh>
        ))}
        {/* connecting bridge over the void */}
        <mesh position={[0, WORLD.concourseY, -13]} receiveShadow>
          <boxGeometry args={[20, 0.5, 8]} />
          <meshStandardMaterial
            color={TWIN.mezzanine}
            roughness={0.9}
            transparent
            opacity={concourseVisible ? 1 : 0.28}
          />
        </mesh>
        <mesh position={[0, WORLD.concourseY, 13]} receiveShadow>
          <boxGeometry args={[20, 0.5, 8]} />
          <meshStandardMaterial
            color={TWIN.mezzanine}
            roughness={0.9}
            transparent
            opacity={concourseVisible ? 1 : 0.28}
          />
        </mesh>

        {/* fare gates */}
        {range(-6, 6, 2).map((x) => (
          <group key={`gate-${x}`} position={[x, WORLD.concourseY + 0.25, -13]}>
            {[-0.6, 0.6].map((z) => (
              <mesh key={z} position={[0, 0.55, z]} castShadow>
                <boxGeometry args={[1.4, 1.1, 0.4]} />
                <meshStandardMaterial color={TWIN.metal} metalness={0.5} roughness={0.45} />
              </mesh>
            ))}
            <mesh position={[0, 1.2, 0]}>
              <boxGeometry args={[0.16, 0.08, 1.2]} />
              <meshStandardMaterial
                color={TWIN.nominal}
                emissive={TWIN.nominal}
                emissiveIntensity={0.35}
              />
            </mesh>
          </group>
        ))}

        {/* entrances */}
        {[
          [-13, -17],
          [13, 17],
        ].map(([x, z]) => (
          <group key={`ent-${x}`} position={[x!, WORLD.concourseY + 0.25, z!]}>
            <mesh position={[0, 1.6, 0]} castShadow>
              <boxGeometry args={[7, 3.2, 0.3]} />
              <meshStandardMaterial
                color={TWIN.wall}
                roughness={0.9}
                transparent
                opacity={concourseVisible ? 1 : 0.3}
              />
            </mesh>
            <mesh position={[0, 0.6, 0.4]}>
              <boxGeometry args={[3.4, 2.2, 0.1]} />
              <meshStandardMaterial
                color={TWIN.psd}
                transparent
                opacity={0.2}
                roughness={0.2}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* ---------------- Escalators & stairs ---------------- */}
      {[
        { x: -8, z: WORLD.platform1Z + 2.4, dir: -1 },
        { x: 8, z: WORLD.platform2Z - 2.4, dir: 1 },
      ].map(({ x, z, dir }) => (
        <Escalator key={`esc-${x}`} x={x} z={z} dir={dir} />
      ))}
      <Stairs x={18} z={WORLD.platform2Z - 2.4} />
      <Stairs x={-18} z={WORLD.platform1Z + 2.4} />

      {/* ---------------- Platform furniture, signage, passengers ---------------- */}
      {[WORLD.platform1Z, WORLD.platform2Z].map((z) => {
        const wall = z > 0 ? z + 3.6 : z - 3.6;
        return (
          <group key={`furn-${z}`}>
            {range(-22, 22, 11).map((x) => (
              <Bench key={`bench-${z}-${x}`} x={x} z={wall + (z > 0 ? -0.7 : 0.7)} />
            ))}
            {range(-18, 18, 12).map((x) => (
              <Sign key={`sign-${z}-${x}`} x={x} z={wall} />
            ))}
          </group>
        );
      })}

      <Passengers />
    </group>
  );
}

/** Static crowd — enough to read as an operating station, not a simulation. */
function Passengers() {
  const people = useMemo(
    () => [
      [-20, WORLD.platform1Z + 1],
      [-14, WORLD.platform1Z - 1.4],
      [-6, WORLD.platform1Z + 0.6],
      [2, WORLD.platform1Z - 0.8],
      [14, WORLD.platform1Z + 1.2],
      [-22, WORLD.platform2Z - 1],
      [-15, WORLD.platform2Z + 1.2],
      [-9, WORLD.platform2Z - 0.6],
      [-2, WORLD.platform2Z + 0.9],
      [16, WORLD.platform2Z - 1.2],
      [22, WORLD.platform2Z + 0.8],
    ],
    [],
  );
  return (
    <group>
      {people.map(([x, z], i) => (
        <mesh key={i} position={[x!, 1.85, z!]} castShadow>
          <capsuleGeometry args={[0.2, 0.8, 4, 8]} />
          <meshStandardMaterial color={TWIN.person} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

function Bench({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 1, z]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[2.4, 0.12, 0.6]} />
        <meshStandardMaterial color={TWIN.metal} metalness={0.4} roughness={0.6} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1, 0.22, 0]}>
          <boxGeometry args={[0.12, 0.44, 0.5]} />
          <meshStandardMaterial color={TWIN.metal} metalness={0.5} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function Sign({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 1, z]}>
      <mesh position={[0, 3.1, 0]}>
        <boxGeometry args={[2.6, 0.6, 0.08]} />
        <meshStandardMaterial
          color={TWIN.accent}
          emissive={TWIN.accent}
          emissiveIntensity={0.35}
          roughness={0.6}
        />
      </mesh>
      <mesh position={[0, 3.55, 0]}>
        <boxGeometry args={[0.08, 0.3, 0.08]} />
        <meshStandardMaterial color={TWIN.metal} metalness={0.5} roughness={0.5} />
      </mesh>
    </group>
  );
}

function Escalator({ x, z, dir }: { x: number; z: number; dir: number }) {
  const rise = WORLD.concourseY - 1;
  const run = 9;
  const len = Math.sqrt(rise * rise + run * run);
  const angle = Math.atan2(rise, run);
  return (
    <group position={[x, 1 + rise / 2, z + (dir * run) / 2]}>
      <mesh rotation={[dir * -angle, 0, 0]} castShadow>
        <boxGeometry args={[3.2, 0.5, len]} />
        <meshStandardMaterial color={TWIN.metal} metalness={0.45} roughness={0.5} />
      </mesh>
      {[-1.7, 1.7].map((o) => (
        <mesh key={o} position={[o, 0.7, 0]} rotation={[dir * -angle, 0, 0]}>
          <boxGeometry args={[0.1, 1.1, len]} />
          <meshStandardMaterial color={TWIN.psd} transparent opacity={0.18} />
        </mesh>
      ))}
    </group>
  );
}

function Stairs({ x, z }: { x: number; z: number }) {
  const steps = 14;
  return (
    <group position={[x, 1, z]}>
      {Array.from({ length: steps }).map((_, i) => (
        <mesh key={i} position={[0, (i * 6) / steps, (-i * 8) / steps]} castShadow>
          <boxGeometry args={[3, 0.3, 0.6]} />
          <meshStandardMaterial color={TWIN.column} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

function range(from: number, to: number, step: number) {
  const out: number[] = [];
  for (let v = from; v <= to; v += step) out.push(v);
  return out;
}
