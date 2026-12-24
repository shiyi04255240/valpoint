import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent, RefObject } from 'react';

type Point = { x: number; y: number };
const home = { x: 500, y: 500, zoom: 1 };
const clamp = (n: number) => Math.max(0, Math.min(1000, n));

export function useMapViewport(canvas: RefObject<SVGSVGElement>) {
  const [view, setView] = useState(home);
  const [unitsPerPixel, setUnitsPerPixel] = useState(1);
  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const updateSize = ({ width, height }: DOMRectReadOnly) => {
      const side = Math.min(width, height);
      if (side > 0) setUnitsPerPixel(1000 / side);
    };
    updateSize(el.getBoundingClientRect());
    const observer = new ResizeObserver(([entry]) => updateSize(entry.contentRect));
    observer.observe(el);
    return () => observer.disconnect();
  }, [canvas]);
  const pointers = useRef(new Map<number, Point>());
  const moved = useRef(false);
  const gesture = useCallback(
    (from: Point, to: Point, factor: number) => {
      const box = canvas.current?.getBoundingClientRect();
      if (!box || !box.width || !box.height) return;
      const unit = 1000 / Math.min(box.width, box.height);
      const cx = box.left + box.width / 2,
        cy = box.top + box.height / 2;
      setView((v) => {
        const zoom = Math.max(1, Math.min(6, v.zoom * factor));
        return {
          zoom,
          x: clamp(v.x + unit * ((from.x - cx) / v.zoom - (to.x - cx) / zoom)),
          y: clamp(v.y + unit * ((from.y - cy) / v.zoom - (to.y - cy) / zoom)),
        };
      });
    },
    [canvas],
  );
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    function wheel(e: WheelEvent) {
      e.preventDefault();
      const anchor = { x: e.clientX, y: e.clientY };
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 500 : 1);
      gesture(anchor, anchor, Math.exp(-Math.max(-240, Math.min(240, delta)) * 0.002));
    }
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [canvas, gesture]);
  function start(e: PointerEvent<SVGSVGElement>) {
    if (e.button !== 0 || e.target !== e.currentTarget || pointers.current.size >= 2) return;
    moved.current = pointers.current.size > 0;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function pan(e: PointerEvent<SVGSVGElement>) {
    const old = pointers.current.get(e.pointerId);
    if (!old) return;
    const next = { x: e.clientX, y: e.clientY };
    if (!moved.current && Math.hypot(old.x - next.x, old.y - next.y) < 4) return;
    moved.current = true;
    const other = [...pointers.current.values()].find((v) => v !== old);
    pointers.current.set(e.pointerId, next);
    if (!other) return gesture(old, next, 1);
    const center = (p: Point) => ({ x: (p.x + other.x) / 2, y: (p.y + other.y) / 2 });
    const distance = (p: Point) => Math.max(1, Math.hypot(p.x - other.x, p.y - other.y));
    gesture(center(old), center(next), distance(next) / distance(old));
  }
  function end(e: PointerEvent<SVGSVGElement>) {
    return pointers.current.delete(e.pointerId) && !moved.current;
  }
  const width = 1000 / view.zoom;
  return {
    start,
    pan,
    end,
    viewBox: [view.x - width / 2, view.y - width / 2, width, width].join(' '),
    zoom: view.zoom,
    zoomBy: (factor: number) => setView((v) => ({ ...v, zoom: Math.min(6, Math.max(1, v.zoom * factor)) })),
    reset: () => setView(home),
    // Match Leaflet's 32px marker at rest and keep at least 24px when zoomed in.
    markerScale: (unitsPerPixel * Math.max(0.75, 1 / Math.sqrt(view.zoom))) / view.zoom,
    hitRadius: (20 * unitsPerPixel) / view.zoom,
  };
}
