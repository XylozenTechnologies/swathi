"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const items = [
  { quote: "My skin isn’t what it was in my twenties.", learn: "How your 30s and 40s can change what your skin needs, and where protein and healthy fats come in.", img: "/1.png" },
  { quote: "Winters and air conditioning leave me dry and dull.", learn: "The foods and hydration habits that support your skin’s normal barrier.", img: "/2.png" },
  { quote: "I keep hearing about gut health but don’t know where to start.", learn: "Simple ways to add fibre, variety and fermented foods to your week.", img: "/3.png" },
  { quote: "I’m vegetarian, busy, and cooking the same few things.", learn: "Easy combinations from your international supermarket that fit a work week.", img: "/4.png" },
];

export default function ForYou() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="container foryou" id="for-you">
      <h2 className="foryou-title">Does this sound like you?</h2>
      <div className="foryou-grid">
        <div className="foryou-sticky" aria-hidden="true">
          <div className="foryou-frame">
            {items.map((it, i) => (
              <div key={i} className={"foryou-img" + (i === active ? " on" : "")} >
                <Image src={it.img} alt="" fill sizes="(max-width: 900px) 0px, 400px" priority={i === 0} />
                <span>{String(i + 1).padStart(2, "0")}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="foryou-list">
          {items.map((it, i) => (
            <article key={i} data-i={i} ref={(el) => { refs.current[i] = el; }} className={"foryou-item" + (i === active ? " on" : "")}>
              <div className="foryou-num">{String(i + 1).padStart(2, "0")}</div>
              <h3>“{it.quote.replace(/[“”]/g, "")}”</h3>
              <p><strong>You will learn:</strong> {it.learn}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
