import Link from "next/link";
import type { Metadata } from "next";
import CookieSettingsButton from "@/components/CookieSettingsButton";

export const metadata: Metadata = { title: "Cookie Policy – SwathiWebinar" };

export default function CookiePolicy() {
  return (
    <main className="policy">
      <Link href="/" className="logo">SwathiWebinar</Link>
      <h1>Cookie Policy</h1>
      <p className="muted">Last updated: 1 March 2025</p>

      <h2>What are cookies?</h2>
      <p>Cookies are small text files stored on your device when you visit a website. They help the site work, remember your choices and understand how it is used.</p>

      <h2>Cookies we use</h2>
      <table>
        <thead><tr><th>Category</th><th>Purpose</th><th>Example</th><th>Duration</th></tr></thead>
        <tbody>
          <tr><td>Necessary</td><td>Remember your cookie choice; basic site function. Always on.</td><td>keeper_cookie_consent</td><td>180 days</td></tr>
          <tr><td>Necessary</td><td>Remember which webinars you registered for (browser storage, never sent to us).</td><td>keeper_registrations</td><td>Until cleared</td></tr>
          <tr><td>Analytics</td><td>Help us understand which webinars are popular. Only set if you accept.</td><td>None set by default</td><td>Varies</td></tr>
          <tr><td>Marketing</td><td>Measure campaigns and show relevant content. Only set if you accept.</td><td>None set by default</td><td>Varies</td></tr>
        </tbody>
      </table>

      <h2>Managing your choices</h2>
      <p>You can change your mind at any time: <CookieSettingsButton />. You can also block or delete cookies in your browser settings, though parts of the site may then not work as expected.</p>

      <h2>Contact</h2>
      <p>Questions about this policy? Contact us through the Contact Us link on our website.</p>

      <p><Link href="/">← Back to webinars</Link></p>
    </main>
  );
}
