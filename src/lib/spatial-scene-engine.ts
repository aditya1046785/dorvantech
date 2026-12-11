import type * as ThreeNs from "three";
import type { MutableRefObject } from "react";
import { buildSpatialGeometry } from "./spatial-scene-geometry";

export function mountSpatialScene(
  THREE: typeof ThreeNs,
  container: HTMLDivElement,
  refs: {
    activeLayer: MutableRefObject<number>;
    pauseRef: MutableRefObject<boolean>;
    redraw: MutableRefObject<() => void>;
  },
  onReadyChange: (ready: boolean) => void,
): () => void {
  let renderer: ThreeNs.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return () => {};
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const { scene, camera, system, panels, curve, pulse, baseMaterial } = buildSpatialGeometry(THREE);
  let visible = false;
  let contextLost = false;
  let frame = 0;
  let time = 0;
  let lastFrame = 0;
  let lastDraw = 0;
  let renderedStatic = false;
  const pointer = { x: 0, y: 0 };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const animate = () => {
    frame = 0;
    if (!visible || document.hidden || contextLost) { lastFrame = 0; return; }
    const isStatic = reduced.matches || refs.pauseRef.current;
    if (isStatic && renderedStatic) return;
    const now = performance.now();
    if (!isStatic && now - lastDraw < 1000 / 30) { frame = requestAnimationFrame(animate); return; }
    lastDraw = now;
    const delta = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
    lastFrame = now;
    if (!isStatic) {
      time += delta * 0.3;
      system.rotation.y += (pointer.x * 0.22 - system.rotation.y) * 0.035;
      system.rotation.z += (-pointer.y * 0.05 - system.rotation.z) * 0.035;
      system.position.y = Math.sin(time) * 0.08;
      curve.getPoint(time % 1, pulse.position);
    }
    panels.forEach((panel, index) => {
      const mat = panel.material as ThreeNs.MeshStandardMaterial;
      mat.emissive.setHex(index === refs.activeLayer.current % 3 ? 0x112d5b : 0x000000);
    });
    renderer.render(scene, camera);
    renderedStatic = isStatic;
    if (!isStatic) frame = requestAnimationFrame(animate);
  };

  const wake = () => {
    renderedStatic = false;
    lastFrame = 0;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (visible && !document.hidden && !contextLost) frame = requestAnimationFrame(animate);
  };

  const move = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    pointer.x = (e.clientX - rect.left) / rect.width - 0.5;
    pointer.y = (e.clientY - rect.top) / rect.height - 0.5;
  };
  const reset = () => { pointer.x = 0; pointer.y = 0; };
  const resize = () => {
    renderedStatic = false;
    const { width, height } = container.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    wake();
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
    cancelAnimationFrame(frame);
    frame = 0;
    onReadyChange(false);
  };
  const onRestored = () => { contextLost = false; onReadyChange(true); wake(); };

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  intersection.observe(container);
  container.addEventListener("pointermove", move);
  container.addEventListener("pointerleave", reset);
  renderer.domElement.addEventListener("webglcontextlost", onLost);
  renderer.domElement.addEventListener("webglcontextrestored", onRestored);
  refs.redraw.current = wake;
  document.addEventListener("visibilitychange", wake);
  reduced.addEventListener("change", wake);
  resize();
  onReadyChange(true);

  return () => {
    cancelAnimationFrame(frame);
    refs.redraw.current = () => {};
    document.removeEventListener("visibilitychange", wake);
    reduced.removeEventListener("change", wake);
    observer.disconnect();
    intersection.disconnect();
    container.removeEventListener("pointermove", move);
    container.removeEventListener("pointerleave", reset);
    renderer.domElement.removeEventListener("webglcontextlost", onLost);
    renderer.domElement.removeEventListener("webglcontextrestored", onRestored);
    const materials = new Set<ThreeNs.Material>();
    scene.traverse((obj) => {
      const mesh = obj as ThreeNs.Mesh;
      mesh.geometry?.dispose();
      if (mesh.material) (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m) => materials.add(m));
    });
    materials.forEach((m) => m.dispose());
    baseMaterial.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
