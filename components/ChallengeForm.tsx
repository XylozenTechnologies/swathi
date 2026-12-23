"use client";
import { useState } from "react";
import { upcoming } from "@/lib/webinars";

export default function ChallengeForm() {
  const [err, setErr] = useState<Record<string, string>>({});
  const [ok, setOk] = useState(false);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const errors: Record<string, string> = {};
    if (!String(f.get("name")).trim()) errors.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(String(f.get("email")))) errors.email = "Enter a valid email";
    if (!String(f.get("country")).trim()) errors.country = "Please enter your country";
    if (!f.get("webinar")) errors.webinar = "Please choose a webinar";
    if (!f.get("consent")) errors.consent = "Please tick this box to continue";
    setErr(errors);
    if (Object.keys(errors).length) return;
    setOk(true);
  };

  return (
    <section className="container ask" id="ask">
      <div className="ask-intro">
        <h2>What would you like help with?</h2>
        <p>Save your seat and tell Swathi what to cover.</p>
      </div>
      {ok ? (
        <div className="ask-done"><div className="tick">✓</div><h3>Thank you! Your seat request is in.</h3><p>We’ll email you the details.</p></div>
      ) : (
        <form className="ask-form" onSubmit={submit} noValidate>
          <label>Full name
            <input name="name" autoComplete="name" aria-invalid={!!err.name} />
            {err.name && <em>{err.name}</em>}
          </label>
          <label>Email
            <input name="email" type="email" autoComplete="email" aria-invalid={!!err.email} />
            {err.email && <em>{err.email}</em>}
          </label>
          <label>Country you live in
            <input name="country" autoComplete="country-name" aria-invalid={!!err.country} />
            {err.country && <em>{err.country}</em>}
          </label>
          <label>Webinar
            <select name="webinar" defaultValue="" aria-invalid={!!err.webinar}>
              <option value="" disabled>Choose one</option>
              {upcoming.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
            </select>
            {err.webinar && <em>{err.webinar}</em>}
          </label>
          <label className="wide">Your challenge
            <textarea name="challenge" rows={4} placeholder="For example: my skin gets very dry in winter and I skip lunch on work days" />
          </label>
          <label className="check wide">
            <input type="checkbox" name="consent" aria-invalid={!!err.consent} />
            <span>I agree that my details may be used to run this webinar, and that my challenge may be discussed without my name.</span>
          </label>
          {err.consent && <em className="wide">{err.consent}</em>}
          <button className="btn wide-btn" type="submit">Save my seat</button>
        </form>
      )}
    </section>
  );
}
