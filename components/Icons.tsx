export const Arrow = ({ dir = "right" }: { dir?: "right" | "left" | "down" }) => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden
    style={{ transform: dir === "left" ? "rotate(180deg)" : dir === "down" ? "rotate(90deg)" : undefined }}>
    <path d="M2 8h12M9 3l5 5-5 5" />
  </svg>
);
export const Clock = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
    <circle cx="8" cy="8" r="6.5" /><path d="M8 4v4.2l2.6 1.6" />
  </svg>
);
export const Play = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="#fff" aria-hidden><path d="M3 1.5v11l9-5.5z" /></svg>
);
export const Person = () => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#9a9aa6" strokeWidth="1.2" aria-hidden>
    <rect x="2.5" y="3.5" width="11" height="9" rx="1.5" /><path d="M2.5 10l3-3 3 3 2-2 3 3" />
  </svg>
);
export const LinkedIn = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#4f46e5" aria-hidden>
    <path d="M20 2H4a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM8.3 19H5.5V9.7h2.8V19zM6.9 8.5a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2zM19 19h-2.8v-4.5c0-1.1 0-2.5-1.5-2.5s-1.8 1.2-1.8 2.4V19h-2.8V9.7h2.7v1.3c.4-.7 1.300-1.500 2.700-1.500 2.900 0 3.400 1.900 3.400 4.400V19z" />
  </svg>
);
export const Facebook = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#4f46e5" aria-hidden>
    <path d="M24 12a12 12 0 1 0-13.900 11.900v-8.400H7.100V12h3V9.400c0-3 1.800-4.700 4.500-4.700 1.300 0 2.700.2 2.700.2v3h-1.500c-1.500 0-2 .9-2 1.900V12h3.400l-.5 3.500h-2.900v8.400A12 12 0 0 0 24 12z" />
  </svg>
);
