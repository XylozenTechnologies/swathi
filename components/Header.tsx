"use client";
import { useEffect, useRef, useState } from "react";
import { useModals } from "./ModalProvider";

export default function Header() {
  const { openDemo } = useModals();
  const [, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const away = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(null);
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  return (
    <header className="nav" ref={ref}>
      <div className="nav-left">
        <a href="#top" className="logo">SwathiWebinar</a>
        <nav aria-label="Primary" className={mobile ? "open" : ""}>
          <a href="#for-you" onClick={() => setMobile(false)}>Is this for you?</a>
          <a href="#upcoming" onClick={() => setMobile(false)}>Webinars</a>
          <a href="#about" onClick={() => setMobile(false)}>About Swathi</a>
        </nav>
      </div>
      <div className="nav-right">
        <button className="btn" onClick={openDemo}>Register now</button>
        <button className="burger" aria-label="Menu" onClick={() => setMobile(!mobile)}>☰</button>
      </div>
    </header>
  );
}
