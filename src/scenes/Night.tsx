import { floor, Layer, lilac, orange, pink, Post, red, rose } from "./growth";

// The dark, with overgrown posts on both sides. Ostracods write strings of blue lights in between.
export const Night = ({ lights }: { lights: boolean }) => <>
  <path d="M0 48H384" stroke="#8ea4dc" strokeOpacity=".45" strokeWidth="5" />
  <Post x={128} wide={14} tone="d1" foot={520} wild={0.5} /><Post x={258} wide={14} tone="d1" foot={520} wild={0.5} />
  {lights && [[204, 188, 9], [112, 232, 8], [274, 206, 9], [164, 330, 7], [240, 356, 8], [310, 330, 6]].map(([x, y, count], string) => Array.from({ length: count }, (_, one) => { const k = string ? 0.62 : 1; return <circle key={`${x}-${one}`} className="light" cx={x + Math.sin(one * 0.9) * 5 * k} cy={y + one * 27 * k * (1 - one * 0.02)} r={(8.6 - one * 0.62) * k} style={{ animationDelay: `${one * 0.16 + string * 0.7}s` }} />; }))}
  <Post x={40} wide={40} tone="d2" foot={600} grows={[[1.4, "coral", red, 0.85], [3, "fan", lilac, 0.9], [4.8, "coral", orange, 0.8], [12.6, "fan", rose, 0.9], [14, "coral", lilac, 0.95], [15.5, "tubes", rose, 0.65]]} />
  <Post x={334} wide={64} tone="d2" foot={600} grows={[[1.3, "fan", rose, 1], [2.6, "coral", lilac, 0.9], [4, "coral", orange, 1], [5.3, "fan", pink, 0.8]]} />
  <Layer tone="d4" points={[[-6, 508], [70, 490], [150, 520], [230, 526], [310, 500], [392, 484]]} close={floor} grows={[[0.6, "coral", pink, 1], [1.5, "brain", lilac, 0.8], [2.6, "coral", orange, 0.6], [4.1, "fan", lilac, 1.05], [4.8, "coral", red, 0.9]]} />
</>;
