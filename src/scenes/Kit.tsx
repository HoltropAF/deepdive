// The gear as drawings, for the rack in Stats. Draw <KitPaint /> once in the same svg.
export const KitPaint = () => (
  <defs>
    <linearGradient id="kit-suit" x2="1"><stop stopColor="#1c3138" /><stop offset=".5" stopColor="#36535c" /><stop offset="1" stopColor="#182b31" /></linearGradient>
    <linearGradient id="kit-aluminium" x2="1"><stop stopColor="#7f9aa2" /><stop offset=".3" stopColor="#e3eef0" /><stop offset=".62" stopColor="#a5bbc1" /><stop offset="1" stopColor="#5d7981" /></linearGradient>
    <linearGradient id="kit-steel" x2="1"><stop stopColor="#3f5861" /><stop offset=".3" stopColor="#92aab2" /><stop offset=".62" stopColor="#5f7a83" /><stop offset="1" stopColor="#2f464e" /></linearGradient>
    <linearGradient id="kit-lead" x2="0" y2="1"><stop stopColor="#8fa3aa" /><stop offset="1" stopColor="#4f666e" /></linearGradient>
    <linearGradient id="kit-wood" x2="0" y2="1"><stop stopColor="#8d6a50" /><stop offset="1" stopColor="#5c4334" /></linearGradient>
    <linearGradient id="kit-sky" x2="0" y2="1"><stop stopColor="#163f4b" /><stop offset="1" stopColor="#4d8d99" /></linearGradient>
    <linearGradient id="kit-sand" x2="0" y2="1"><stop stopColor="#cdb795" /><stop offset="1" stopColor="#7f7159" /></linearGradient>
  </defs>
);

// Short arms and legs for a shorty, long ones for every other suit.
export const Suit = ({ name = "shorty" }: { name?: string }) => (
  <g>
    {!/short/i.test(name) && <path d="M-38-1l-4 32 12 2 6-30zM38-1l4 32-12 2-6-30zM-24 38l1 42h16l5-40zM24 38l-1 42H7L2 40z" fill="url(#kit-suit)" />}
    <path d="M-13-46q13 7 26 0l15 7q7 4 8 12l3 19-14 3-4-15q-3 14-1 27l5 39-20 2-5-24-5 24-20-2 5-39q2-13-1-27l-4 15-14-3 3-19q1-8 8-12z" fill="url(#kit-suit)" />
    <path d="M-13-46q13 9 26 0l-3 9q-10 4-20 0z" fill="#101f24" /><path d="M0-37v44" stroke="#7fd0d6" strokeWidth="1.5" /><path d="M-22-20q5 16 2 34M22-20q-5 16-2 34" stroke="#ff9d80" strokeWidth="2.6" fill="none" />
  </g>
);
export const Tank = ({ name = "" }: { name?: string }) => (
  <g>
    <rect x="-15" y="-34" width="30" height="82" rx="14" fill={`url(#kit-${/steel/i.test(name) ? "steel" : "aluminium"})`} /><path d="M-15 38h30v4q0 8-8 8H-7q-8 0-8-8z" fill="#20383f" /><rect x="-16" y="-8" width="32" height="6" fill="#27434b" />
    <path d="M-5-34v-8h10v8z" fill="#6f8990" /><rect x="-10" y="-48" width="20" height="7" rx="3" fill="#a9bec4" /><rect x="9" y="-50" width="9" height="11" rx="3" fill="#24393f" />
  </g>
);
export const Belt = () => <g><path d="M-44-3q44 17 88 0v9q-44 17-88 0z" fill="#22383f" /><rect x="-37" y="-5" width="18" height="20" rx="4" fill="url(#kit-lead)" /><rect x="19" y="-5" width="18" height="20" rx="4" fill="url(#kit-lead)" /><rect x="-9" width="18" height="17" rx="3" fill="#b9cdd2" /><path d="M-4 4h8v9h-8z" fill="#22383f" /></g>;
export const Mask = () => <g><path d="M-24-9q24-7 48 0 4 14-6 20-9 4-13-4-5-7-10 0-4 8-13 4-10-6-6-20z" fill="#1b3037" /><path d="M-20-6q9-3 17-3v9q-5 1-7 6-4 3-8 1-5-5-2-13zM20-6q-9-3-17-3v9q5 1 7 6 4 3 8 1 5-5 2-13z" fill="#7cc6d0" /><path d="M-16-3l6-2-5 9z" fill="#fff" opacity=".5" /></g>;
export const Fin = () => <g><path d="M-15-28q7-5 13 0l1 22 5 34q-10 6-21 0l1-34z" fill="#2c7d8a" /><path d="M-10-4l-2 31M-5-4l1 31" stroke="#1b515b" strokeWidth="2" /><path d="M-15-28q7-5 13 0l1 20h-15z" fill="#1d343b" /></g>;
