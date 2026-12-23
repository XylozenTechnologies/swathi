"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Webinar } from "@/lib/webinars";

type Ctx = {
  openRegister: (w: Webinar) => void;
  openWatch: (w: Webinar) => void;
  openDemo: () => void;
  registered: number[];
};
const C = createContext<Ctx>(null!);
export const useModals = () => useContext(C);

type State = { kind: "register" | "watch"; w: Webinar } | { kind: "demo" } | null;
const KEY = "keeper_registrations";

export default function ModalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(null);
  const [registered, setRegistered] = useState<number[]>([]);

  useEffect(() => {
    try { setRegistered(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch {}
  }, []);

  const close = useCallback(() => setState(null), []);
  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [state, close]);

  const markRegistered = (id: number) => {
    const next = Array.from(new Set([...registered, id]));
    setRegistered(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };

  return (
    <C.Provider value={{
      registered,
      openRegister: (w) => setState({ kind: "register", w }),
      openWatch: (w) => setState({ kind: "watch", w }),
      openDemo: () => setState({ kind: "demo" }),
    }}>
      {children}
      {state && (
        <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div className={`modal ${state.kind === "watch" ? "wide" : ""}`} role="dialog" aria-modal="true">
            <button className="x" aria-label="Close" onClick={close}>×</button>
            {state.kind === "watch" && <Player w={state.w} />}
            {state.kind === "register" && (
              <Form key="r" title={`Register: ${state.w.title}`} cta="Reserve my spot"
                done="You're registered! We'll email you the joining link." onDone={() => markRegistered(state.w.id)} onClose={close} />
            )}
            {state.kind === "demo" && (
              <Form key="d" title="Book a demo" cta="Request demo" company
                done="Thanks! Our team will reach out within one business day." onClose={close} />
            )}
          </div>
        </div>
      )}
    </C.Provider>
  );
}

function Form({ title, cta, done, company, onDone, onClose }: {
  title: string; cta: string; done: string; company?: boolean; onDone?: () => void; onClose: () => void;
}) {
  const [err, setErr] = useState<Record<string, string>>({});
  const [ok, setOk] = useState(false);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const errors: Record<string, string> = {};
    if (!String(f.get("name")).trim()) errors.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(String(f.get("email")))) errors.email = "Enter a valid email";
    setErr(errors);
    if (Object.keys(errors).length) return;
    onDone?.(); setOk(true);
  };
  if (ok) return (
    <div className="success"><div className="tick">✓</div><h3>{done}</h3><button className="btn" onClick={onClose}>Close</button></div>
  );
  return (
    <form onSubmit={submit} noValidate>
      <h3>{title}</h3>
      <label>Full name<input name="name" autoFocus aria-invalid={!!err.name} />{err.name && <em>{err.name}</em>}</label>
      <label>Work email<input name="email" type="email" aria-invalid={!!err.email} />{err.email && <em>{err.email}</em>}</label>
      {company && <label>Company<input name="company" /></label>}
      <button className="btn" type="submit">{cta}</button>
    </form>
  );
}

function Player({ w }: { w: Webinar }) {
  const total = w.minutes * 60;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (!playing) return;
    ref.current = setInterval(() => setT((x) => (x >= total ? (setPlaying(false), total) : x + 15)), 250);
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [playing, total]);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  return (
    <div>
      <div className="screen" style={{ background: w.art }}>
        <button className="play big-play" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>
          {playing ? "❚❚" : "▶"}
        </button>
      </div>
      <div className="controls">
        <input type="range" min={0} max={total} value={t} aria-label="Seek" onChange={(e) => setT(+e.target.value)} />
        <span>{fmt(Math.min(t, total))} / {fmt(total)}</span>
      </div>
      <h3 style={{ marginTop: 12 }}>{w.title}</h3>
      <p style={{ fontSize: 13 }}>{w.description}</p>
    </div>
  );
}
