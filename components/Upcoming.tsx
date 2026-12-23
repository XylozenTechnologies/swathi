"use client";
import { upcoming } from "@/lib/webinars";
import { Arrow, Clock } from "./Icons";
import { useModals } from "./ModalProvider";

export default function Upcoming() {
  const { openRegister, registered } = useModals();
  return (
    <section className="container upcoming reveal" id="upcoming">
      <h2>Pick where you want to start</h2>
      <div className="grid-4">
        {upcoming.map((w, i) => {
          const done = registered.includes(w.id);
          return (
            <article key={w.id} className="card hoverable">
              <div className="art" style={{ background: w.art }}>
                <span className="pick-num">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="card-body">
                <div className="tags">
                  {w.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                  <span className="mins"><Clock /> {w.durationLabel}</span>
                </div>
                <h3>{w.title}</h3>
                <p className="sub">{w.subtitle}</p>
                <p>{w.description}</p>
                <p className="meta">{w.dateLabel} · {w.priceLabel}</p>
                {done
                  ? <span className="link registered">✓ Registered</span>
                  : <button className="link" onClick={() => openRegister(w)}>Save my seat <Arrow /></button>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
