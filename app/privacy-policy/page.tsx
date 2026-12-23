import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy – SwathiWebinar" };

export default function Page() {
  return (
    <main className="policy">
      <Link href="/" className="logo">SwathiWebinar</Link>
      <h1>Privacy Policy</h1>
      <p className="muted">Last updated: 23 December 2026</p>

      <h2>Who we are</h2>
      <p>SwathiWebinar runs online nutrition webinars on skin and gut health, led by Swathi. In this policy, “we” means SwathiWebinar, [Business address]. For any question about your details, write to [Email].</p>
      <h2>What we collect</h2>
      <ul><li><strong>When you save your seat:</strong> your name, email, country, the webinar you choose, and the challenge you choose to write.</li><li><strong>When you buy the Master Book:</strong> your name, email and payment status. Payments are handled by Razorpay. We do not see or store your card, UPI or bank details.</li><li><strong>When you browse:</strong> basic technical data such as device and pages visited, only if you accept analytics cookies. See our <Link href="/cookie-policy">Cookie Policy</Link>.</li></ul>
      <p>The challenge you write may include details about your skin, digestion or diet. Share only what you are comfortable with. You can leave that box empty.</p>
      <h2>Why we use it</h2>
      <ul><li>To book your seat and send the joining link and reminders.</li><li>To cover your challenge in the webinar. We never use your name when we do.</li><li>To deliver the Master Book and answer your questions.</li><li>To keep records of payments, refunds and complaints.</li></ul>
      <p>We use your details for these purposes because you asked us to, or gave your consent when you ticked the box on the booking form. We do not sell your details and we do not use them for unrelated marketing without asking you first.</p>
      <h2>Who we share it with</h2>
      <p>Only with the services we need to run the webinars: our payment provider (Razorpay), our email and webinar-hosting tools, and our website host. They may process your details outside your country, including in India. We do not share your details with advertisers.</p>
      <h2>How long we keep it</h2>
      <p>We keep booking details for as long as needed to run the webinar and answer questions, then for the period the law requires us to keep payment and tax records. Challenge text is deleted after the webinar unless you ask us to remove it sooner.</p>
      <h2>Your rights</h2>
      <p>You can ask us to show you what we hold, correct it, delete it, or stop using it. You can withdraw your consent at any time. Write to [Email] and we will reply within 30 days. This applies wherever you live, including India, the UK and Europe, and Australia.</p>
      <p>If you are not happy with our answer, write to our grievance officer at [Email]. You may also complain to the data protection authority in your country.</p>
      <h2>Security and changes</h2>
      <p>We use reputable providers and limit who can see your details. No online service is perfectly secure, so we cannot promise absolute security. If we change this policy, we will update the date below.</p>

      <p><Link href="/">← Back to webinars</Link></p>
    </main>
  );
}
