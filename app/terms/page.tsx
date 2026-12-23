import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms – SwathiWebinar" };

export default function Page() {
  return (
    <main className="policy">
      <Link href="/" className="logo">SwathiWebinar</Link>
      <h1>Terms and Conditions</h1>
      <p className="muted">Last updated: 23 December 2026</p>

      <h2>About these terms</h2>
      <p>These terms apply when you book a SwathiWebinar session or buy the Master Book. By booking or paying, you agree to them. If you do not agree, please do not book.</p>
      <h2>Education only, not medical advice</h2>
      <p>Our webinars and the Master Book are for education only and are not medical advice. Food can support your skin and gut, but we do not promise a cure or a particular result. For skin conditions, hormonal concerns, allergies or dietary restrictions, please consult a qualified doctor or dietitian. Never delay or stop medical care because of something you heard in a webinar.</p>
      <h2>Booking a seat</h2>
      <ul><li>Your seat is for the person who booked it.</li><li>Prices are shown on the booking page in [CURRENCY] and include [taxes included or excluded].</li><li>Times are shown for the US, Europe and Australia. You are responsible for joining at the right local time.</li><li>If we need to reschedule or cancel, we will email you and offer a new date or a refund under our <Link href="/refund-policy">Refund Policy</Link>.</li></ul>
      <h2>Master Book</h2>
      <p>The Master Book is a digital product for your personal use. You may not copy, share, resell or post it. We deliver it by [delivery method] within [timing].</p>
      <h2>Your challenge and what we may share</h2>
      <p>If you write a challenge on the booking form, you agree that we may discuss it in the live session without using your name. We will not share your name, email or country with other attendees.</p>
      <h2>Our responsibility</h2>
      <p>We take care to give accurate, useful information, but we cannot be responsible for results that depend on your health, your circumstances or how you apply the advice. Nothing in these terms limits any right you have under the consumer laws of your country.</p>
      <h2>Law and contact</h2>
      <p>These terms are governed by the laws of India. Questions or complaints: write to [Email].</p>

      <p><Link href="/">← Back to webinars</Link></p>
    </main>
  );
}
