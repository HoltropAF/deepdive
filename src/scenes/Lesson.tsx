import { floor, Layer, lilac, orange, pink, red, rose, rust, side } from "./growth";
import { School, ripples } from "./water";

// Where you learn: a rope down to the sand, a ring to swim through and a low reef further on.
export const Lesson = () => <>
  <Layer tone="d1" wild={0.6} points={[[-6, 346], [60, 326], [130, 366], [210, 378], [300, 340], [392, 336]]} close={floor} /><School x={36} y={250} many={10} />
  <Layer tone="d2" points={[[290, 720], [304, 420], [326, 388], [356, 380], [392, 392]]} close={side} grows={[[1.5, "coral", pink, 0.6], [2.2, "fan", lilac, 0.65], [3, "table", rose, 0.55]]} />
  <Layer tone="sand1" wild={0} points={[[-6, 412], [90, 400], [180, 410], [270, 402], [392, 398]]} close={floor} />{ripples}
  <path d="M246 -4C242 120 250 280 246 424" stroke="#e8f6f8" strokeOpacity=".75" strokeWidth="2.6" fill="none" />{[[60, red], [140, "#e8f6f8"], [220, red], [300, "#e8f6f8"], [380, red]].map(([y, c]) => <rect key={y} x="240" y={y} width="11" height="16" rx="4" fill={c as string} />)}<path d="M228 424h36l5 17h-46z" className="near" />
  <g fill="none"><ellipse cx="102" cy="372" rx="31" ry="40" stroke="#e8f6f8" strokeWidth="6" /><ellipse cx="102" cy="372" rx="31" ry="40" stroke={red} strokeWidth="6" strokeDasharray="28 28" /><path d="M102 412V450" stroke="#e8f6f8" strokeOpacity=".7" strokeWidth="2" /></g><path d="M90 450h24l4 11H86z" className="near" />
  <Layer tone="d3" points={[[-10, 490], [18, 474], [48, 494], [70, 540], [80, 720]]} close="H-10Z" grows={[[0.7, "fan", lilac, 1], [1.5, "coral", red, 0.85], [2.3, "brain", rust, 0.6]]} />
  <Layer tone="d3" points={[[316, 720], [328, 530], [350, 496], [392, 484]]} close={side} grows={[[1.6, "tubes", rose, 0.7], [2.3, "coral", orange, 1]]} />
  <Layer tone="sand2" wild={0} points={[[-6, 530], [100, 518], [220, 530], [310, 520], [392, 514]]} close={floor} />
</>;
