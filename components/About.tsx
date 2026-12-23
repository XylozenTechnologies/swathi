import Image from "next/image";

const points = [
  { h: "No imported diet charts", p: "No swapping your rasam for a kale salad. We start from your kitchen." },
  { h: "Straight talk", p: "Food can support your skin. It cannot promise a cure, and we will not." },
  { h: "Your question, on the table", p: "Send your challenge ahead and it can be discussed live." },
];

export default function About() {
  return (
    <section className="container about reveal" id="about">
      <div className="about-photo">
        <Image src="/swathi.png" alt="Swathi" width={1024} height={1536} sizes="(max-width: 900px) 100vw, 480px" />
      </div>
      <div className="about-body">
        <h2>Meet your guide, Swathi</h2>
        <p className="about-cred">Swathi is an internationally certified nutritionist and skin care consultant. She holds a Master Level Nutrition &amp; Wellness Advisor certification from Nutrilite Health Institute, California, and has trained in Integrative Dietetics and Holistic Health at ISMN, India.</p>
        <ul className="about-bullets">
          <li>10 years as a Senior Software Engineer before moving into nutrition</li>
          <li>Engineering graduate from YDIT, Bangalore</li>
          <li>Master’s Level Certified Beauty Advisor, Airblack Beauty</li>
          <li>Best Performance Award from international makeup brand Krylon, held at Marriott, Chennai</li>
        </ul>
        <ul>
          {points.map((x) => (
            <li key={x.h}><h3>{x.h}</h3><p>{x.p}</p></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
