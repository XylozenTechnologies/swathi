"use client";
import { upcoming } from "@/lib/webinars";
import { useModals } from "./ModalProvider";

export default function Cta() {
  const { openRegister } = useModals();
  return (
    <section className="cta reveal" id="cta">
      <h2>Your skin and gut will thank you. Save your seat today.</h2>
      <button className="btn" onClick={() => openRegister(upcoming[0])}>Register now</button>
    </section>
  );
}
