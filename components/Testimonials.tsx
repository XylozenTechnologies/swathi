"use client";
import { useEffect, useRef, useState } from "react";

type Item = { id: string; name: string; role: string; quote: string; date: string };

// Placeholder copy: replace with real testimonials from attendees.
const ITEMS: Item[] = Array.from({ length: 6 }, (_, i) => ({
  id: `t${i + 1}`,
  name: "[Name]",
  role: "[City]",
  quote: "[Testimonial from a woman who attended: what she was struggling with, what she tried from the session, and what changed for her skin or gut.]",
  date: "[DATE]",
}));

const SETS = 4;
const CARDS = Array.from({ length: SETS }).flatMap(() => ITEMS);

function Stars() {
  return (
    <div className="tm-stars" aria-label="5 out of 5">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" aria-hidden="true"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
      ))}
    </div>
  );
}

export default function Testimonials() {
  const [active, setActive] = useState<Item | null>(null);
  const [dragging, setDragging] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const down = useRef(false), drag = useRef(false), hover = useRef(false);
  const startX = useRef(0), lastX = useRef(0), x = useRef(0), vel = useRef(0), moved = useRef(false), setW = useRef(0);
  const activeRef = useRef<Item | null>(null);
  activeRef.current = active;

  useEffect(() => {
    const measure = () => { if (track.current) setW.current = track.current.scrollWidth / SETS; };
    const wrap = () => {
      const w = setW.current;
      if (!w) return;
      while (x.current <= -2 * w) x.current += w;
      while (x.current > -w) x.current -= w;
    };
    measure();
    x.current = -setW.current;
    const onResize = () => { const p = setW.current; measure(); if (p && setW.current) x.current = (x.current / p) * setW.current; };
    window.addEventListener("resize", onResize);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const tick = () => {
      if (track.current) {
        if (!setW.current) { measure(); x.current = -setW.current; }
        if (setW.current && !drag.current) {
          if (Math.abs(vel.current) > 0.05) { x.current += vel.current; vel.current *= 0.95; }
          else {
            vel.current = 0;
            if (!reduce && !hover.current && !activeRef.current && !down.current) x.current -= 0.75;
          }
          wrap();
          track.current.style.transform = `translate3d(${x.current}px,0,0)`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener("resize", onResize); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setActive(null);
    window.addEventListener("keydown", k);
    document.body.style.overflow = active ? "hidden" : "";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [active]);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    down.current = true; drag.current = false; moved.current = false;
    startX.current = lastX.current = e.clientX; vel.current = 0;
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!down.current || !track.current) return;
    const dx = e.clientX - lastX.current; lastX.current = e.clientX;
    if (Math.abs(e.clientX - startX.current) > 8) {
      if (!moved.current) {
        moved.current = true; drag.current = true; setDragging(true);
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
      }
      x.current += dx; vel.current = vel.current * 0.4 + dx * 0.6;
      const w = setW.current;
      if (w) { while (x.current <= -2 * w) x.current += w; while (x.current > -w) x.current -= w; }
      track.current.style.transform = `translate3d(${x.current}px,0,0)`;
    }
  };
  const onUp = (e?: React.PointerEvent<HTMLDivElement>) => {
    if (!down.current) return;
    down.current = false; drag.current = false; setDragging(false);
    try { e && e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
    if (moved.current) {
      vel.current = Math.max(-18, Math.min(18, vel.current));
      setTimeout(() => { moved.current = false; }, 150);
    } else vel.current = 0;
  };

  return (
    <section className="tm" id="testimonials">
      <div className="container"><h2>From women who attended</h2></div>
      <div
        className={"tm-runway" + (dragging ? " grabbing" : "")}
        style={{ touchAction: "pan-y" }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onMouseEnter={() => { hover.current = true; }}
        onMouseLeave={() => { hover.current = false; if (down.current) onUp(); }}
      >
        <div className="tm-track" ref={track}>
          {CARDS.map((c, i) => (
            <div key={`${c.id}-${i}`} className="tm-card" onClick={() => !moved.current && setActive(c)}>
              <div className="tm-top">
                <div className="tm-avatar">{c.name.replace(/[^A-Za-z]/g, "").charAt(0) || "S"}</div>
                <div className="tm-who"><h3>{c.name}</h3><p>{c.role}</p></div>
              </div>
              <p className="tm-quote">“{c.quote}”</p>
              <div className="tm-bottom"><Stars /><span>{c.date}</span></div>
            </div>
          ))}
        </div>
      </div>

      {active && (
        <div className="tm-modal" role="dialog" aria-modal="true" onClick={() => setActive(null)}>
          <div className="tm-dialog" onClick={(e) => e.stopPropagation()}>
            <button className="tm-close" aria-label="Close" onClick={() => setActive(null)}>✕</button>
            <div className="tm-top tm-dtop">
              <div className="tm-avatar">{active.name.replace(/[^A-Za-z]/g, "").charAt(0) || "S"}</div>
              <div className="tm-who"><h3>{active.name}</h3><p>{active.role}</p></div>
              <div className="tm-dmeta"><Stars /><span>{active.date}</span></div>
            </div>
            <blockquote>“{active.quote}”</blockquote>
          </div>
        </div>
      )}
    </section>
  );
}
