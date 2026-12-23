"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CONSENT_EVENT, readConsent, writeConsent } from "@/lib/consent";

export default function CookieBanner() {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const c = readConsent();
    if (c) { setAnalytics(c.analytics); setMarketing(c.marketing); } else setOpen(true);
    const reopen = () => { setCustom(true); setOpen(true); };
    window.addEventListener(CONSENT_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_EVENT, reopen);
  }, []);

  const save = (a: boolean, m: boolean) => {
    writeConsent({ necessary: true, analytics: a, marketing: m });
    setAnalytics(a); setMarketing(m); setOpen(false); setCustom(false);
  };

  if (!open) return null;
  return (
    <div className="cookie" role="dialog" aria-label="Cookie consent">
      <p>
        We use cookies to keep the site working and, with your permission, to understand how it is used.
        See our <Link href="/cookie-policy">Cookie Policy</Link>.
      </p>
      {custom && (
        <div className="cookie-opts">
          <label><input type="checkbox" checked disabled /> Necessary (always on)</label>
          <label><input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> Analytics</label>
          <label><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /> Marketing</label>
        </div>
      )}
      <div className="cookie-actions">
        {custom
          ? <button className="btn" onClick={() => save(analytics, marketing)}>Save preferences</button>
          : <>
              <button className="btn ghost" onClick={() => setCustom(true)}>Customize</button>
              <button className="btn ghost" onClick={() => save(false, false)}>Reject all</button>
              <button className="btn" onClick={() => save(true, true)}>Accept all</button>
            </>}
      </div>
    </div>
  );
}
