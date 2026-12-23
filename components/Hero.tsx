"use client";
import { upcoming } from "@/lib/webinars";
import { useModals } from "./ModalProvider";

export default function Hero() {
  const { openRegister } = useModals();
  return (
    <section className="hero">
      <video className="hero-video" src="/bg.mp4" autoPlay muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} disablePictureInPicture />
      <div className="eyebrow">Skin and gut nutrition webinars with Swathi</div>
      <h1>Eat Indian,<br />Wherever You Live</h1>
      <p>Your skin has changed and so has your grocery aisle. Learn to support both skin and gut with the dal, sabzi and grains you grew up with.</p>
      <div className="hero-cta">
        <a href="#upcoming" className="btn ghost">View webinars</a>
        <button className="btn" onClick={() => openRegister(upcoming[0])}>Register now</button>
      </div>
      <p className="hero-note">Next live session: [DATE] · [TIME] with US, Europe and Australia timings</p>
    </section>
  );
}
