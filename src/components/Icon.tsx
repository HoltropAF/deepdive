import type { ReactNode } from "react";

const paths = {
  logs: <><path d="M6 3h11a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1Z" /><path d="M5 18.500a2 2 0 0 1 2-1.500h12" /><path d="M8.5 9c1.2-1.3 2.3-1.3 3.5 0s2.3 1.3 3.5 0" /></>,
  wildlife: <><path d="M3 12c3-5 9.5-6.5 14-2.500L21 6.500v11l-4-3C12.5 18.5 6 17 3 12Z" /><path d="M7.5 11.200h.01" strokeWidth="2.8" /></>,
  stats: <path d="M5 20v-7M12 20V5M19 20v-10" />,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a8 8 0 0 0-1.7-1L14.5 3h-5l-.4 3.100a8 8 0 0 0-1.7 1l-2.4-1-2 3.400L5.1 11a7 7 0 0 0 0 2L3 14.500l2 3.4 2.4-1a8 8 0 0 0 1.7 1l.4 3.100h5l.4-3.100a8 8 0 0 0 1.7-1l2.4 1 2-3.4-2.1-1.500a7 7 0 0 0 .1-1Z" /></>,
  tune: <><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.500" /><circle cx="8" cy="17" r="2.500" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  share: <path d="M12 15V3.500M7.500 8 12 3.500 16.500 8M6 12H5v8.500h14V12h-1" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
  wave: <path d="M3 10c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0 3 2 4.5 0M3 16c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0 3 2 4.5 0" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.900l1.5 1.500M17.6 17.600l1.5 1.500M2 12h2M20 12h2M4.9 19.100l1.5-1.500M17.6 6.400l1.5-1.5" /></>,
  moon: <path d="M20 14.500A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.500Z" />,
  shore: <path d="M3 20c2-1.500 4-1.500 6 0s4 1.500 6 0 4-1.500 6 0M5 13a8 8 0 0 1 14-3zM12 11l-2 6" />,
  boat: <path d="M3 13h18l-3 5H6zM8 13V8h6l3 5M3 21.500c2-1.300 4-1.300 6 0s4 1.300 6 0 4-1.300 6 0" />,
  jetty: <path d="M3 10h15M6 10v8M14 10v8M18 10V6M3 21.5c2-1.3 4-1.3 6 0s4 1.3 6 0 4-1.3 6 0" />,
  liveaboard: <path d="M2 14h20l-3 5H5zM5 14v-4h12v4M8 10V6h6l1 4M9 12h.01M13 12h.01" />,
  lake: <path d="M7 14V11M7 3l4 8H3zM16 14v-2M16 6l3.500 6h-7zM3 18c2-1.500 4-1.500 6 0s4 1.500 6 0 4-1.500 6 0" />,
  pool: <path d="M8 16V6a2 2 0 0 1 4 0M16 16V6a2 2 0 0 1 4 0M8 9h8M8 13h8M3 20c2-1.500 4-1.500 6 0s4 1.500 6 0 4-1.500 6 0" />,
  other: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" />,
  partly: <><path d="M8 4V2.500M3 9H1.500M4.3 5.300l-1-1M5 11a4 4 0 0 1 6.500-4.500" /><path d="M8 20a4 4 0 0 1 0-8 5 5 0 0 1 9.500-.5A4.300 4.300 0 0 1 18 20z" /></>,
  cloudy: <path d="M7 19a4.500 4.500 0 0 1 0-9 6 6 0 0 1 11-.5A4.800 4.800 0 0 1 18 19z" />,
  rain: <path d="M7 15a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500-.5A4.300 4.300 0 0 1 17.500 15zM8 18l-1 3M12.500 18l-1 3M17 18l-1 3" />,
  windy: <path d="M3 9h11a2.700 2.700 0 1 0-2.500-3.700M3 13h15.500a2.700 2.700 0 1 1-2.500 3.700M3 17h7" />,
  water0: <path d="M3 13h18" />,
  water1: <path d="M3 13c2-1.500 4-1.500 6 0s4 1.500 6 0 4-1.500 6 0" />,
  water2: <path d="M3 14c2.500-6 5-6 6 0 2-6 4.500-6 6 0 2-6 4.500-6 6 0" />,
  water3: <path d="M2 19c6 0 5-13 12-13 5 0 6 5 3 6-1-2-4-1-4 2 0 3 3 5 9 5" />,
  high: <><path d="M2 12c4-6.500 16-6.500 20 0-4 6.500-16 6.500-20 0z" /><circle cx="12" cy="12" r="3" /></>,
  average: <path d="M2 11c4 7.500 16 7.500 20 0zM9 11.500a3 3 0 0 0 6 0" />,
  low: <path d="M3 10c4 5.500 14 5.500 18 0M7 14.500 5.500 17M12 15v3M17 14.500l1.500 2.500" />,
  suit: <path d="M9 3h6l4 4-2 4-1.500-1V21h-3v-6h-1v6h-3V10L7 11 5 7z" />,
  tank: <path d="M8 21V9a4 4 0 0 1 8 0v12zM12 5V2.500M9.500 2.500h5" />,
  weight: <path d="M7 9h10l2.500 11h-15zM9 9a3 3 0 1 1 6 0" />,
  course: <path d="M12 5 2 9.500l10 4.500 10-4.500zM6 12v4.500c3 2.500 9 2.500 12 0V12" />,
  buddy: <><circle cx="8.500" cy="8" r="3.300" /><path d="M2 20c0-7 13-7 13 0M15 5.200a3.300 3.300 0 0 1 0 5.800M17.500 14.500c3 .8 4.500 2.700 4.500 5.500" /></>,
  school: <><path d="M12 21c-5-6-7-8.500-7-12a7 7 0 0 1 14 0c0 3.500-2 6-7 12z" /><circle cx="12" cy="9" r="2.500" /></>,
  trip: <path d="M4 8h16v12H4zM9 8V5h6v3M4 13h16" />,
  done: <path d="m5 12.500 4.500 4.500L19 7" />,
  auto: <><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" /></>,
} satisfies Record<string, ReactNode>;
export type IconName = keyof typeof paths;

export const Icon = ({ name, size = 22 }: { name: IconName; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
);
