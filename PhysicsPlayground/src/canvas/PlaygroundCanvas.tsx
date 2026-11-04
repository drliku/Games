import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { getWorld } from '../physics/worldInstance';
import { render } from '../render/Renderer';
import { InputController } from './InputController';
import { LIBRARY_BY_ID } from '../physics/catalog';
import { screenToWorld } from '../render/camera';
import { snap } from '../utils/math';

/** Shared handle so other parts of the UI (keyboard shortcuts, thumbnails) can reach the canvas. */
export const canvasHandle: { canvas: HTMLCanvasElement | null; controller: InputController | null } = {
  canvas: null,
  controller: null,
};

export function PlaygroundCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const world = getWorld();
    const controller = new InputController(canvas);
    canvasHandle.canvas = canvas;
    canvasHandle.controller = controller;

    const initial = useStore.getState();
    world.sync(initial.scene, initial.mode);

    const unsub = useStore.subscribe((s, prev) => {
      if (s.scene !== prev.scene || s.mode !== prev.mode) world.sync(s.scene, s.mode);
      if (s.tool !== prev.tool) controller.resetTool();
      if (s.camera !== prev.camera) controller.refreshHover();
    });

    let dpr = window.devicePixelRatio || 1;
    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      // Schedule first so a rendering error can never stop the simulation loop.
      raf = requestAnimationFrame(loop);
      const dt = Math.max(0, t - last);
      last = t;
      const s = useStore.getState();
      if (s.mode === 'play' && s.running) world.step(dt, s.speed);
      render(ctx, {
        scene: s.scene,
        world,
        camera: s.camera,
        view: s.view,
        mode: s.mode,
        selection: s.selection,
        hoverObj: controller.hoverObj,
        hoverJoint: controller.hoverJoint,
        preview: controller.preview,
        width: canvas.clientWidth,
        height: canvas.clientHeight,
        dpr,
        now: t,
      });
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      unsub();
      controller.destroy();
      canvasHandle.canvas = null;
      canvasHandle.controller = null;
    };
  }, []);

  // Drag & drop from the object library.
  const onDrop = (e: React.DragEvent) => {
    const id = e.dataTransfer.getData('text/x-pp-item');
    const item = LIBRARY_BY_ID[id];
    if (!item) return;
    e.preventDefault();
    const canvas = ref.current!;
    const r = canvas.getBoundingClientRect();
    const st = useStore.getState();
    let p = screenToWorld({ x: e.clientX - r.left, y: e.clientY - r.top }, st.camera, r.width, r.height);
    if (st.snap) p = { x: snap(p.x, 25), y: snap(p.y, 25) };
    st.addPrefab(item.create(p));
    st.setTool({ type: 'select' });
  };

  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full touch-none select-none outline-none"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('text/x-pp-item')) e.preventDefault();
      }}
      onDrop={onDrop}
    />
  );
}
