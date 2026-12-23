import Link from "next/link";

const links = [
  ["Contact", "/contact"],
  ["Privacy policy", "/privacy-policy"],
  ["Terms", "/terms"],
  ["Refund policy", "/refund-policy"],
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="sf-brand">SwathiWebinar</div>
      <p className="sf-contact">[Email] · [WhatsApp number] · [Business address]</p>
      <ul className="sf-links">
        {links.map(([t, h]) => <li key={t}><Link href={h}>{t}</Link></li>)}
      </ul>
      <p className="sf-disclaimer">These webinars are for education only and are not medical advice. For skin conditions, hormonal concerns or dietary restrictions, please consult a qualified doctor or dietitian.</p>
      <p className="sf-copy">© 2027 SwathiWebinar</p>
    </footer>
  );
}
