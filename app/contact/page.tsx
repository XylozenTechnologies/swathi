import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact – SwathiWebinar" };

export default function Page() {
  return (
    <main className="policy">
      <Link href="/" className="logo">SwathiWebinar</Link>
      <h1>Contact us</h1>
      <p className="muted">Last updated: 23 December 2026</p>

      <h2>Write to us</h2>
      <p>Questions about a webinar, the Master Book, a payment or your booking? Send us a message and we will reply within two working days.</p>
      <ul><li><strong>Email:</strong> [Email]</li><li><strong>WhatsApp:</strong> [WhatsApp number]</li><li><strong>Business address:</strong> [Business address]</li><li><strong>Hours:</strong> [Days and hours you reply]</li></ul>
      <h2>Before a webinar</h2>
      <p>If you have booked a seat, you can add your challenge in the form on the <Link href="/#ask">home page</Link> so Swathi can cover it live. Challenges are discussed without your name.</p>
      <p>Our webinars run in more than one time zone, so check the time shown for the US, Europe or Australia on the booking page, and write to us if you are unsure which one applies to you.</p>
      <h2>Complaints and grievances</h2>
      <p>If something has gone wrong with a booking, a payment or how we handle your details, write to our grievance officer.</p>
      <ul><li><strong>Grievance officer:</strong> [Name, designation]</li><li><strong>Email:</strong> [Email]</li></ul>
      <p>We acknowledge complaints within 48 hours and aim to resolve them within one month.</p>

      <p><Link href="/">← Back to webinars</Link></p>
    </main>
  );
}
