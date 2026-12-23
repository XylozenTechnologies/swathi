import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Refund Policy – SwathiWebinar" };

export default function Page() {
  return (
    <main className="policy">
      <Link href="/" className="logo">SwathiWebinar</Link>
      <h1>Cancellation and Refund Policy</h1>
      <p className="muted">Last updated: 23 December 2026</p>

      <h2>Webinar seats</h2>
      <ul><li><strong>You cancel [NUMBER] hours or more before the session:</strong> choose a full refund or move to another date.</li><li><strong>You cancel less than [NUMBER] hours before, or do not attend:</strong> no refund, but we will move you to a later session once if you write to us within 7 days.</li><li><strong>We cancel or reschedule:</strong> you can take a full refund or a place in the new session.</li><li><strong>You were charged twice or the wrong amount:</strong> we refund the difference in full.</li></ul>
      <h2>Master Book</h2>
      <p>The Master Book is a digital product delivered by [delivery method]. Once it has been delivered it cannot be returned, so it is not refundable, except in these cases:</p>
      <ul><li>The file is faulty or incomplete and we cannot fix it within 7 days.</li><li>You were charged more than once.</li><li>You did not receive it within [timing] of paying.</li></ul>
      <h2>How to ask for a refund</h2>
      <p>Email [Email] with your name, the email you booked with and the reason. We acknowledge every request within 48 hours and decide within 7 days.</p>
      <h2>How refunds are paid</h2>
      <p>Approved refunds go back to the original payment method through Razorpay. Banks usually take 5 to 7 working days to show them. If your refund has not arrived after that, write to us with the payment reference and we will follow it up.</p>
      <h2>Still unhappy?</h2>
      <p>Write to our grievance officer at [Email]. We aim to resolve complaints within one month.</p>

      <p><Link href="/">← Back to webinars</Link></p>
    </main>
  );
}
