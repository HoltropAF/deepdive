// Small things in the water.
// A school of small fish far away, all looking the same way.
export const School = ({ x, y, k = 1, many = 14 }: { x: number; y: number; k?: number; many?: number }) => <g className="school" fill="#d8f6fb" opacity=".5">{Array.from({ length: many }, (_, one) => <path key={one} transform={`translate(${(x + ((one * 37) % 84) * k).toFixed(1)} ${(y + ((one * 29) % 47) * k + Math.sin(one * 2.3) * 5).toFixed(1)}) scale(${(k * (0.7 + (one % 4) * 0.12)).toFixed(2)})`} d="M14 0Q8 -5 1 -1L-4 -4V4L1 1Q8 5 14 0Z" />)}</g>;

// The surface from below, for the first metres.
export const surface = <path d="M-6 0H390V9Q370 17 346 10T298 10T250 10T202 10T154 10T106 10T58 10T-6 11Z" fill="#e6fbff" opacity=".3" />;

// Lines in the sand.
export const ripples = <path d="M20 424q40-10 80 0t80 0 80 0 80 0M-10 450q50-12 100 0t100 0 100 0 100 0M30 482q50-12 100 0t100 0 100 0" stroke="#fff" strokeOpacity=".1" strokeWidth="2.5" fill="none" strokeLinecap="round" />;
