import { useEffect, useState } from 'react';
import Matter from 'matter-js';
import { Bomb, Copy, FlipHorizontal2, Link2, Lock, MousePointerClick, Ruler, Trash2, Unlock } from 'lucide-react';
import type { JointDef, MaterialId, ObjDef, Vec } from '../types';
import { useStore } from '../store/useStore';
import { MATERIALS, MATERIAL_LIST } from '../physics/materials';
import { JOINT_LABELS, KIND_LABEL, PALETTE, STATIC_COLOR, makeJoint } from '../physics/catalog';
import { gearTeeth } from '../physics/bodyFactory';
import { getWorld } from '../physics/worldInstance';
import { PX_PER_METER, add, dist, rotate } from '../utils/math';
import { IconButton, Section, Segmented, Slider, Toggle, cx } from './ui';
import { ItemIcon, JointIcon } from './ItemIcon';
import { GravityControls } from './GravityControls';

/** 2D bodies are treated as 10 cm thick slices: Matter mass → kilograms. */
const MASS_TO_KG = 40;
const deg = (r: number) => Math.round((r * 180) / Math.PI);
const rad = (d: number) => (d * Math.PI) / 180;

const TIPS = {
  density: 'Density is how heavy a material is for its size. Mass = density × area, so big or dense things are heavier.',
  friction: 'Friction is how grippy a surface is. Ice is close to 0 and slides; rubber is close to 1 and grips.',
  bounce: 'Bounciness (restitution) is the share of speed kept after a bounce. 0 = thud, 1 = bounces forever.',
  air: 'Air drag slows moving objects down. Feathers have lots, cannonballs have little.',
  rotation: 'The angle of the object. Angles are measured clockwise from horizontal.',
  static: 'Fixed objects never move, but other things can still hit them — like the ground.',
  motorSpeed: 'Target spinning speed in revolutions per minute. Negative spins anticlockwise.',
  motorTorque: 'Torque is the twisting strength of the motor. More torque climbs steeper hills.',
  stiffness: "Stiffness is how hard the spring pulls back when stretched (Hooke's law: F = k × stretch).",
  damping: 'Damping drains energy from the bounce so the spring settles down.',
  length: 'The rest length: how long the connection wants to be.',
  fanPower: 'How hard the fan pushes. Light, large objects get pushed the most (F = m × a, so a = F ÷ m).',
  range: 'How far the effect reaches. It gets weaker with distance.',
  attract: 'Positive pulls objects in like gravity; negative pushes them away.',
  blast: 'Objects inside the blast radius get an outward push that fades with distance. Light objects fly further.',
};

function useObject(id: string | undefined) {
  return useStore((s) => (id ? s.scene.objects.find((o) => o.id === id) : undefined));
}

function useLive(id: string | undefined) {
  const [live, setLive] = useState<{ mass: number; speed: number; spin: number; destroyed: boolean } | null>(null);
  useEffect(() => {
    if (!id) return;
    const read = () => {
      const w = getWorld();
      const b = w.body(id);
      if (!b) {
        setLive({ mass: 0, speed: 0, spin: 0, destroyed: w.destroyed.has(id) });
        return;
      }
      const v = w.velocityOf(id);
      setLive({
        mass: b.isStatic ? Infinity : b.mass * MASS_TO_KG,
        speed: (Math.hypot(v.x, v.y) * 60) / PX_PER_METER,
        spin: b.isStatic ? 0 : (Matter.Body.getAngularVelocity(b) * 60 * 60) / (2 * Math.PI),
        destroyed: false,
      });
    };
    read();
    const t = setInterval(read, 150);
    return () => clearInterval(t);
  }, [id]);
  return live;
}

function ColorRow({ value, onChange, extra = [] }: { value: string; onChange: (c: string) => void; extra?: string[] }) {
  const colors = [...PALETTE, STATIC_COLOR, '#f8fafc', '#1e293b', ...extra];
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          title={c}
          onClick={() => onChange(c)}
          className={cx(
            'h-6 w-6 rounded-full ring-1 ring-black/10 transition-transform hover:scale-110',
            value.toLowerCase() === c.toLowerCase() && 'ring-2 ring-indigo-500 ring-offset-2',
          )}
          style={{ background: c }}
        />
      ))}
      <label
        title="Custom colour"
        className="relative h-6 w-6 cursor-pointer overflow-hidden rounded-full ring-1 ring-black/10"
        style={{ background: 'conic-gradient(#ef4444,#f59e0b,#84cc16,#06b6d4,#6366f1,#ec4899,#ef4444)' }}
      >
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
    </div>
  );
}

function MaterialPicker({ value, onChange }: { value: MaterialId | null; onChange: (m: MaterialId) => void }) {
  return (
    <>
      <div className="grid grid-cols-4 gap-1.5">
        {MATERIAL_LIST.map((m) => (
          <button
            key={m.id}
            type="button"
            title={m.blurb}
            onClick={() => onChange(m.id)}
            className={cx(
              'flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10.5px] font-medium transition-all',
              value === m.id ? 'bg-indigo-50 text-indigo-700 ring-2 ring-indigo-400' : 'bg-slate-50 text-slate-600 hover:bg-slate-100',
            )}
          >
            <span className="h-4 w-4 rounded-md ring-1 ring-black/10" style={{ background: m.color }} />
            {m.label}
          </button>
        ))}
      </div>
      {value && <p className="mt-2 text-[11.5px] text-slate-500">{MATERIALS[value].blurb}</p>}
    </>
  );
}

const MATERIAL_COLORS = new Set(MATERIAL_LIST.map((m) => m.color));

function materialPatch(o: ObjDef, m: MaterialId): Partial<ObjDef> {
  const mat = MATERIALS[m];
  const patch: Partial<ObjDef> = { material: m, density: mat.density, friction: mat.friction, restitution: mat.restitution };
  // Recolour only if the object still wears its old material's default colour.
  if (MATERIAL_COLORS.has(o.color) && !o.isStatic) patch.color = mat.color;
  return patch;
}

// ─── Object panel ────────────────────────────────────────────────────────────

function ObjectPanel({ obj }: { obj: ObjDef }) {
  const update = (patch: Partial<ObjDef>, transient = false) => useStore.getState().updateObjects([obj.id], patch, transient);
  const mode = useStore((s) => s.mode);
  const joints = useStore((s) => s.scene.joints);
  const objects = useStore((s) => s.scene.objects);
  const live = useLive(obj.id);
  const st = useStore.getState();
  const myJoints = joints.filter((j) => j.a === obj.id || j.b === obj.id);
  const nameOf = (id: string | null) => (id ? objects.find((o) => o.id === id)?.name ?? '?' : 'Background');

  const sizeSliders = () => {
    switch (obj.kind) {
      case 'ball':
      case 'wheel':
      case 'magnet':
        return <Slider label="Radius" value={obj.r ?? 20} min={4} max={200} step={1} format={(v) => `${(v / PX_PER_METER).toFixed(2)} m`} onChange={(r, t) => update({ r }, t)} />;
      case 'gear':
        return (
          <Slider
            label="Radius"
            value={obj.r ?? 40}
            min={15}
            max={160}
            step={1}
            format={(v) => `${gearTeeth(v)} teeth`}
            tip="Gears of any size mesh because the tooth spacing stays the same."
            onChange={(r, t) => update({ r }, t)}
          />
        );
      case 'polygon':
        return (
          <>
            <Slider label="Size" value={obj.r ?? 28} min={6} max={200} step={1} format={(v) => `${(v / PX_PER_METER).toFixed(2)} m`} onChange={(r, t) => update({ r }, t)} />
            <Slider label="Sides" value={obj.sides ?? 6} min={3} max={12} step={1} onChange={(sides, t) => update({ sides }, t)} />
          </>
        );
      case 'path':
        return (
          <>
            <Slider label="Scale" value={obj.scale ?? 1} min={0.2} max={5} step={0.05} format={(v) => `${Math.round(v * 100)}%`} onChange={(scale, t) => update({ scale }, t)} />
            {!obj.closed && (
              <Slider label="Thickness" value={obj.thickness ?? 10} min={3} max={60} step={1} format={(v) => `${v}px`} onChange={(thickness, t) => update({ thickness }, t)} />
            )}
          </>
        );
      default: {
        const w = obj.w ?? 50;
        const flip = w < 0;
        return (
          <>
            <Slider
              label="Width"
              value={Math.abs(w)}
              min={4}
              max={Math.max(1200, Math.abs(w))}
              step={1}
              format={(v) => `${(v / PX_PER_METER).toFixed(2)} m`}
              onChange={(v, t) => update({ w: flip ? -v : v }, t)}
            />
            <Slider
              label="Height"
              value={obj.h ?? 50}
              min={4}
              max={Math.max(800, obj.h ?? 50)}
              step={1}
              format={(v) => `${(v / PX_PER_METER).toFixed(2)} m`}
              onChange={(h, t) => update({ h }, t)}
            />
            {obj.kind === 'ramp' && (
              <button
                type="button"
                onClick={() => update({ w: -w, x: obj.x - (2 * w) / 6 * Math.cos(obj.angle), y: obj.y - (2 * w) / 6 * Math.sin(obj.angle) })}
                className="flex h-8 items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" /> Flip direction
              </button>
            )}
          </>
        );
      }
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: `${obj.color}22` }}>
          <span className="h-5 w-5 rounded-md" style={{ background: obj.color }} />
        </div>
        <div className="min-w-0 flex-1">
          <input
            value={obj.name}
            onChange={(e) => update({ name: e.target.value })}
            className="w-full truncate rounded-md bg-transparent text-[15px] font-semibold text-slate-800 outline-none focus:bg-slate-50"
          />
          <div className="text-xs text-slate-400">{KIND_LABEL[obj.kind]}</div>
        </div>
        <IconButton title="Duplicate (Ctrl+D)" onClick={() => st.duplicateSelection()}>
          <Copy className="h-4 w-4" />
        </IconButton>
        <IconButton title="Delete (Del)" variant="danger" onClick={() => st.deleteSelection()}>
          <Trash2 className="h-4 w-4" />
        </IconButton>
      </div>

      {live?.destroyed && (
        <div className="mx-4 mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-200">
          This object left the simulation. Press <b>Reset</b> to bring everything back.
        </div>
      )}

      {mode === 'play' && live && !live.destroyed && (
        <Section title="Live readout">
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              ['Speed', obj.isStatic ? '0' : live.speed.toFixed(1), 'm/s'],
              ['Spin', obj.isStatic ? '0' : Math.abs(live.spin).toFixed(0), 'rpm'],
              ['Momentum', obj.isStatic ? '0' : (live.speed * live.mass).toFixed(0), 'kg·m/s'],
            ].map(([k, v, u]) => (
              <div key={k} className="rounded-xl bg-slate-50 py-2">
                <div className="text-[15px] font-semibold tabular-nums text-slate-800">{v}</div>
                <div className="text-[10.5px] text-slate-400">
                  {k} · {u}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {obj.kind === 'tnt' && (
        <Section title="Explosive">
          <Slider label="Power" value={obj.power ?? 60} min={10} max={100} step={1} tip={TIPS.blast} onChange={(power, t) => update({ power }, t)} />
          <Slider label="Blast radius" value={obj.blastRadius ?? 220} min={50} max={600} step={5} format={(v) => `${(v / PX_PER_METER).toFixed(1)} m`} onChange={(blastRadius, t) => update({ blastRadius }, t)} />
          <div className="mb-2 text-[13px] font-medium text-slate-600">Goes off</div>
          <Segmented
            size="sm"
            value={obj.trigger ?? 'impact'}
            onChange={(trigger) => update({ trigger })}
            options={[
              { value: 'impact', label: 'On impact', title: 'Explodes when hit hard (or tapped)' },
              { value: 'tap', label: 'On tap', title: 'Only explodes when you tap it during play' },
              { value: 'timer', label: 'Timer', title: 'Explodes after the fuse time' },
            ]}
          />
          {obj.trigger === 'timer' && (
            <div className="mt-3">
              <Slider label="Fuse" value={obj.fuse ?? 3} min={0.5} max={15} step={0.5} format={(v) => `${v.toFixed(1)} s`} onChange={(fuse, t) => update({ fuse }, t)} />
            </div>
          )}
          {mode === 'play' && !live?.destroyed && (
            <button
              type="button"
              onClick={() => getWorld().explode(obj.id)}
              className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-rose-500 text-sm font-semibold text-white shadow-soft hover:bg-rose-600"
            >
              <Bomb className="h-4 w-4" /> Detonate now
            </button>
          )}
          <p className="mt-2 text-[11.5px] text-slate-500">Tip: tap an explosive during play to set it off. Nearby explosives chain-react.</p>
        </Section>
      )}

      {obj.kind === 'fan' && (
        <Section title="Fan" right={<Toggle label="" checked={obj.enabled !== false} onChange={(enabled) => update({ enabled })} />}>
          <Slider label="Power" value={obj.strength ?? 50} min={0} max={100} step={1} tip={TIPS.fanPower} onChange={(strength, t) => update({ strength }, t)} />
          <Slider label="Reach" value={obj.range ?? 400} min={50} max={1200} step={10} format={(v) => `${(v / PX_PER_METER).toFixed(1)} m`} tip={TIPS.range} onChange={(range, t) => update({ range }, t)} />
          <p className="text-[11.5px] text-slate-500">Rotate the fan to aim it. Unfix it to turn it into a thruster.</p>
        </Section>
      )}

      {obj.kind === 'magnet' && (
        <Section title="Attractor" right={<Toggle label="" checked={obj.enabled !== false} onChange={(enabled) => update({ enabled })} />}>
          <Slider
            label={(obj.strength ?? 50) >= 0 ? 'Pull strength' : 'Push strength'}
            value={obj.strength ?? 50}
            min={-100}
            max={100}
            step={1}
            tip={TIPS.attract}
            onChange={(strength, t) => update({ strength }, t)}
          />
          <Slider label="Reach" value={obj.range ?? 260} min={50} max={900} step={10} format={(v) => `${(v / PX_PER_METER).toFixed(1)} m`} tip={TIPS.range} onChange={(range, t) => update({ range }, t)} />
        </Section>
      )}

      <Section title="Appearance">
        <ColorRow value={obj.color} onChange={(color) => update({ color })} />
      </Section>

      <Section title="Material">
        <MaterialPicker value={obj.material} onChange={(m) => update(materialPatch(obj, m))} />
      </Section>

      <Section title="Shape">
        <Toggle
          label="Fixed in place"
          icon={obj.isStatic ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
          checked={obj.isStatic}
          tip={TIPS.static}
          onChange={(isStatic) => update({ isStatic })}
        />
        <div className="mt-3">{sizeSliders()}</div>
        <div className="mt-3">
          <Slider
            label="Rotation"
            value={deg(Math.atan2(Math.sin(obj.angle), Math.cos(obj.angle)))}
            min={-180}
            max={180}
            step={1}
            format={(v) => `${v}°`}
            tip={TIPS.rotation}
            onChange={(v, t) => update({ angle: rad(v) }, t)}
          />
        </div>
      </Section>

      <Section title="Physics">
        <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-[13px]">
          <span className="text-slate-500">Mass</span>
          <span className="font-semibold tabular-nums text-slate-800">
            {obj.isStatic ? 'Fixed (∞)' : live && Number.isFinite(live.mass) && live.mass > 0 ? `${live.mass < 10 ? live.mass.toFixed(1) : live.mass.toFixed(0)} kg` : '—'}
          </span>
        </div>
        <Slider
          label="Density"
          value={Math.log(obj.density / 0.0002) / Math.log(60)}
          min={0}
          max={1}
          step={0.005}
          format={() => `${(obj.density * 1000).toFixed(2)} g/cm³`}
          tip={TIPS.density}
          onChange={(v, t) => update({ density: Number((0.0002 * Math.pow(60, v)).toPrecision(3)) }, t)}
        />
        <Slider label="Friction" value={obj.friction} min={0} max={1} step={0.01} format={(v) => v.toFixed(2)} tip={TIPS.friction} onChange={(friction, t) => update({ friction }, t)} />
        <Slider label="Bounciness" value={obj.restitution} min={0} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} tip={TIPS.bounce} onChange={(restitution, t) => update({ restitution }, t)} />
        <Slider label="Air drag" value={obj.airFriction} min={0} max={0.1} step={0.001} format={(v) => v.toFixed(3)} tip={TIPS.air} onChange={(airFriction, t) => update({ airFriction }, t)} />
      </Section>

      {myJoints.length > 0 && (
        <Section title={`Connections (${myJoints.length})`}>
          <div className="space-y-1">
            {myJoints.map((j) => (
              <button
                key={j.id}
                type="button"
                onClick={() => st.select({ joints: [j.id] })}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] text-slate-600 hover:bg-slate-50"
              >
                <JointIcon kind={j.kind} motor={j.motor} className="h-5 w-5" />
                <span className="font-medium">{j.motor ? 'Motor' : JOINT_LABELS[j.kind]}</span>
                <span className="truncate text-slate-400">→ {nameOf(j.a === obj.id ? j.b : j.a)}</span>
              </button>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}

// ─── Joint panel ─────────────────────────────────────────────────────────────

function currentLength(j: JointDef, objects: ObjDef[]): number {
  const anchor = (id: string | null, p: Vec) => {
    if (!id) return p;
    const o = objects.find((x) => x.id === id);
    return o ? add({ x: o.x, y: o.y }, rotate(p, o.angle)) : p;
  };
  const a = anchor(j.a, j.pa);
  const b = anchor(j.b, j.pb);
  if (j.kind === 'pulley' && j.pulley) return dist(a, j.pulley) + dist(b, j.pulley);
  return dist(a, b);
}

function JointPanel({ joint }: { joint: JointDef }) {
  const st = useStore.getState();
  const objects = useStore((s) => s.scene.objects);
  const update = (patch: Partial<JointDef>, transient = false) => useStore.getState().updateJoint(joint.id, patch, transient);
  const nameOf = (id: string | null) => (id ? objects.find((o) => o.id === id)?.name ?? '?' : 'Background');
  const cur = currentLength(joint, objects);
  const title = joint.motor ? 'Motor' : JOINT_LABELS[joint.kind];
  const lengthSlider = (label: string, min: number) => (
    <>
      <Slider
        label={label}
        value={joint.length}
        min={min}
        max={Math.max(1500, joint.length)}
        step={1}
        format={(v) => `${(v / PX_PER_METER).toFixed(2)} m`}
        tip={TIPS.length}
        onChange={(length, t) => update({ length }, t)}
      />
      <button
        type="button"
        onClick={() => update({ length: Math.max(min, cur) })}
        className="flex h-8 items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
      >
        <Ruler className="h-3.5 w-3.5" /> {joint.kind === 'rope' || joint.kind === 'chain' || joint.kind === 'pulley' ? 'Pull taut' : 'Match current distance'}
      </button>
    </>
  );

  return (
    <>
      <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
          <JointIcon kind={joint.kind} motor={joint.motor} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold text-slate-800">{title}</div>
          <div className="truncate text-xs text-slate-400">
            {nameOf(joint.a)} ↔ {nameOf(joint.b)}
          </div>
        </div>
        <IconButton title="Delete connection (Del)" variant="danger" onClick={() => st.deleteSelection()}>
          <Trash2 className="h-4 w-4" />
        </IconButton>
      </div>

      <Section title="Connected">
        <div className="flex gap-2">
          {[joint.a, joint.b].map((id, i) => (
            <button
              key={i}
              type="button"
              disabled={!id}
              onClick={() => id && st.select({ objects: [id] })}
              className="flex flex-1 items-center gap-1.5 truncate rounded-lg bg-slate-50 px-2.5 py-2 text-left text-xs font-medium text-slate-600 enabled:hover:bg-slate-100 disabled:opacity-60"
            >
              <MousePointerClick className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{nameOf(id)}</span>
            </button>
          ))}
        </div>
      </Section>

      {joint.kind === 'hinge' && (
        <Section title="Motor">
          <Toggle
            label="Powered"
            checked={!!joint.motor}
            tip="A motor keeps turning the second object relative to the first."
            onChange={(motor) => update({ motor, motorSpeed: joint.motorSpeed ?? 40, motorTorque: joint.motorTorque ?? 60 })}
          />
          {joint.motor && (
            <div className="mt-3">
              <Slider label="Speed" value={joint.motorSpeed ?? 40} min={-200} max={200} step={1} format={(v) => `${v} rpm`} tip={TIPS.motorSpeed} onChange={(motorSpeed, t) => update({ motorSpeed }, t)} />
              <Slider label="Torque" value={joint.motorTorque ?? 60} min={1} max={100} step={1} format={(v) => `${v}%`} tip={TIPS.motorTorque} onChange={(motorTorque, t) => update({ motorTorque }, t)} />
              <button
                type="button"
                onClick={() => update({ motorSpeed: -(joint.motorSpeed ?? 40) })}
                className="flex h-8 items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" /> Reverse direction
              </button>
            </div>
          )}
        </Section>
      )}

      {joint.kind === 'spring' && (
        <Section title="Spring">
          <Slider
            label="Stiffness"
            value={Math.log(joint.stiffness / 0.001) / Math.log(500)}
            min={0}
            max={1}
            step={0.005}
            format={() => `${Math.round(Math.log(joint.stiffness / 0.001) / Math.log(500) * 100)}%`}
            tip={TIPS.stiffness}
            onChange={(v, t) => update({ stiffness: Number((0.001 * Math.pow(500, v)).toPrecision(3)) }, t)}
          />
          <Slider label="Damping" value={joint.damping} min={0} max={0.2} step={0.002} format={(v) => v.toFixed(3)} tip={TIPS.damping} onChange={(damping, t) => update({ damping }, t)} />
          {lengthSlider('Rest length', 5)}
        </Section>
      )}

      {joint.kind === 'rod' && <Section title="Rod">{lengthSlider('Length', 5)}</Section>}
      {(joint.kind === 'rope' || joint.kind === 'chain' || joint.kind === 'pulley') && (
        <Section title={joint.kind === 'pulley' ? 'Pulley rope' : title}>
          {lengthSlider('Length', 10)}
          {joint.kind === 'pulley' && <p className="mt-2 text-[11.5px] text-slate-500">The rope runs over the wheel: when one side goes down, the other comes up.</p>}
        </Section>
      )}

      <Section title="Options">
        <Toggle
          label="Connected objects collide"
          checked={joint.collide}
          tip="Turn off so the two objects can overlap (handy for wheels inside a car body)."
          onChange={(collide) => update({ collide })}
        />
      </Section>

      {joint.kind !== 'hinge' && joint.kind !== 'weld' && (
        <Section title="Colour">
          <ColorRow value={joint.color} onChange={(color) => update({ color })} extra={['#a16207', '#0ea5e9']} />
        </Section>
      )}
    </>
  );
}

// ─── Multi-selection ─────────────────────────────────────────────────────────

function MultiPanel({ ids }: { ids: string[] }) {
  const objects = useStore((s) => s.scene.objects).filter((o) => ids.includes(o.id));
  const st = useStore.getState();
  const allStatic = objects.every((o) => o.isStatic);
  const mats = new Set(objects.map((o) => o.material));
  const glue = () => {
    const joints: JointDef[] = [];
    for (let i = 1; i < objects.length; i++) {
      const a = objects[i - 1];
      const b = objects[i];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const local = (o: ObjDef) => rotate({ x: mid.x - o.x, y: mid.y - o.y }, -o.angle);
      joints.push(makeJoint('weld', a.id, b.id, local(a), local(b)));
    }
    st.commit((s) => ({ ...s, joints: [...s.joints, ...joints] }));
    st.showToast(`Welded ${objects.length} objects together`);
  };
  return (
    <>
      <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-600">{objects.length}</div>
        <div className="flex-1">
          <div className="text-[15px] font-semibold text-slate-800">{objects.length} objects</div>
          <div className="text-xs text-slate-400">Changes apply to all of them</div>
        </div>
        <IconButton title="Duplicate (Ctrl+D)" onClick={() => st.duplicateSelection()}>
          <Copy className="h-4 w-4" />
        </IconButton>
        <IconButton title="Delete (Del)" variant="danger" onClick={() => st.deleteSelection()}>
          <Trash2 className="h-4 w-4" />
        </IconButton>
      </div>
      <Section title="Build">
        <button
          type="button"
          onClick={glue}
          className="mb-3 flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 text-sm font-semibold text-white shadow-soft hover:bg-indigo-600"
        >
          <Link2 className="h-4 w-4" /> Weld together
        </button>
        <Toggle label="Fixed in place" checked={allStatic} tip={TIPS.static} onChange={(isStatic) => st.updateObjects(ids, { isStatic })} />
      </Section>
      <Section title="Appearance">
        <ColorRow value={objects[0]?.color ?? '#000'} onChange={(color) => st.updateObjects(ids, { color })} />
      </Section>
      <Section title="Material">
        <MaterialPicker value={mats.size === 1 ? objects[0].material : null} onChange={(m) => st.updateObjects(ids, (o) => materialPatch(o, m))} />
      </Section>
    </>
  );
}

// ─── Nothing selected ────────────────────────────────────────────────────────

function ScenePanel() {
  const count = useStore((s) => s.scene.objects.length);
  const jcount = useStore((s) => s.scene.joints.length);
  return (
    <>
      <div className="border-b border-slate-100 px-4 py-3">
        <div className="text-[15px] font-semibold text-slate-800">World</div>
        <div className="text-xs text-slate-400">
          {count} objects · {jcount} connections
        </div>
      </div>
      <Section title="Gravity">
        <GravityControls detailed />
      </Section>
      <Section title="Quick start">
        <ol className="space-y-2.5 text-[13px] leading-snug text-slate-600">
          {[
            ['1', 'Pick an object on the left, then tap the canvas to drop it in.'],
            ['2', 'Use Hinge, Motor, Spring or Rope to connect things into machines.'],
            ['3', 'Draw ramps and shapes with the pencil.'],
            ['4', 'Press Play. Grab and throw things while it runs.'],
            ['5', 'Reset puts your build back exactly as it was.'],
          ].map(([n, t]) => (
            <li key={n} className="flex gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-bold text-indigo-600">{n}</span>
              {t}
            </li>
          ))}
        </ol>
        <div className="mt-4 grid grid-cols-4 gap-1.5 opacity-80">
          {['car', 'gear', 'pendulum', 'tnt'].map((id) => (
            <div key={id} className="flex h-12 items-center justify-center rounded-xl bg-slate-50">
              <ItemIcon id={id} />
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}

export function PropertiesPanel() {
  const selection = useStore((s) => s.selection);
  const obj = useObject(selection.objects.length === 1 ? selection.objects[0] : undefined);
  const joint = useStore((s) => (selection.joints.length === 1 ? s.scene.joints.find((j) => j.id === selection.joints[0]) : undefined));

  let body: React.ReactNode;
  if (selection.objects.length > 1) body = <MultiPanel ids={selection.objects} />;
  else if (obj) body = <ObjectPanel key={obj.id} obj={obj} />;
  else if (joint) body = <JointPanel key={joint.id} joint={joint} />;
  else body = <ScenePanel />;

  return <div>{body}</div>;
}
