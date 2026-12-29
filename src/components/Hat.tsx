// What the pufferfish wears on a special day. Each hat stands on the line y=0, with its middle at x=0.
import type { Season } from "../seasons";

const red = "#d9564c", cream = "#fdf3e9", teal = "#3f9aa3";
const hats: Partial<Record<Season, React.ReactNode>> = {
  christmas: <><path d="M-23 -6Q-14 -46 20 -44Q38 -42 40 -20Q28 -34 20 -26Q24 -14 23 -6z" fill={red} /><rect x="-28" y="-12" width="56" height="14" rx="7" fill={cream} /><circle cx="40" cy="-18" r="8" fill={cream} /></>,
  sinterklaas: <><path d="M-22 0Q-30 -34 0 -62Q30 -34 22 0z" fill={red} /><path d="M0 -52V-6M-13 -32H13" stroke={cream} strokeWidth="6" strokeLinecap="round" /><path d="M-24 -4Q0 6 24 -4" stroke={cream} strokeWidth="8" fill="none" strokeLinecap="round" /></>,
  kingsday: <path d="M-26 0V-32L-13 -17L0 -38L13 -17L26 -32V0Q0 7 -26 0z" fill="#f0813a" stroke="#c95f20" strokeWidth="2.5" strokeLinejoin="round" />,
  birthday: <><path d="M-20 0L2 -54L22 0Q0 8 -20 0z" fill={teal} /><path d="M-13 -17Q2 -9 16 -16M-5 -36Q3 -31 9 -36" stroke={cream} strokeWidth="5" fill="none" /><circle cx="2" cy="-55" r="8" fill="#f2988a" /></>,
  newyear: <><path d="M-17 -5V-40Q0 -47 17 -40V-5z" fill="#16323d" /><path d="M-30 -5Q0 6 30 -5" stroke="#16323d" strokeWidth="8" strokeLinecap="round" fill="none" /><path d="M-17 -13Q0 -7 17 -13" stroke={teal} strokeWidth="7" fill="none" /></>,
  halloween: <><path d="M-20 -4Q-8 -30 -4 -58Q12 -52 20 -34Q14 -36 9 -34Q15 -16 22 -4z" fill="#3d2f63" /><path d="M-36 -3Q0 9 36 -3" stroke="#3d2f63" strokeWidth="9" strokeLinecap="round" fill="none" /><path d="M-17 -11Q0 -4 19 -11" stroke="#f0813a" strokeWidth="6" fill="none" /></>,
  easter: <><path d="M-11 0Q-27 -30 -17 -56Q-3 -50 -3 0zM11 0Q27 -30 17 -56Q3 -50 3 0z" fill={cream} stroke="#dcc6b8" strokeWidth="2" /><path d="M-11 -6Q-19 -28 -15 -45Q-7 -36 -7 -6zM11 -6Q19 -28 15 -45Q7 -36 7 -6z" fill="#f2b5ab" /></>,
  valentine: <path d="M0 -4C-34 -26 -20 -50 0 -34C20 -50 34 -26 0 -4z" fill="#e5667a" />,
};
export const Hat = ({ season, className }: { season: Season | ""; className: string }) => (season && hats[season] ? <svg className={`hat ${className}`} viewBox="-42 -66 84 76" aria-hidden="true">{hats[season]}</svg> : null);
