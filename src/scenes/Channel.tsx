import { floor, Layer, lilac, orange, pink, red, rose, rust, side } from "./growth";
import { School } from "./water";

// Finding your way with a compass: a line of flags through the sand, from one reef to the other.
export const Channel = () => <>
  <Layer tone="d1" wild={0.6} points={[[-6, 316], [70, 300], [140, 344], [200, 362], [262, 340], [320, 306], [392, 316]]} close={floor} /><School x={160} y={232} many={20} />
  <Layer tone="sand1" wild={0} points={[[-6, 384], [90, 376], [190, 382], [290, 376], [392, 382]]} close={floor} />
  <path d="M206 392Q168 408 194 428T176 476T214 540" stroke="#e8f6f8" strokeOpacity=".6" strokeWidth="2" strokeDasharray="7 6" fill="none" />{[[206, 393, 0.5], [187, 419, 0.72], [190, 449, 0.95], [183, 492, 1.25]].map(([x, y, k], one) => <g key={y} transform={`translate(${x} ${y}) scale(${k})`}><path d="M-6 1q6-3 13 0" stroke="#02141a" strokeOpacity=".3" strokeWidth="4" fill="none" /><path d="M0 0V-32" stroke="#e8f6f8" strokeWidth="2.6" strokeLinecap="round" /><path d="M1 -32L19 -26L1 -19Z" fill={one % 2 ? "#e8f6f8" : red} /></g>)}
  <Layer tone="d2" points={[[-6, 268], [34, 276], [66, 316], [88, 364], [116, 396], [134, 440], [138, 720]]} close="H-6Z" grows={[[0.6, "coral", rose, 0.85], [1.4, "table", orange, 0.75], [2.3, "fan", lilac, 0.85], [3.1, "coral", pink, 0.7], [4, "brain", rust, 0.7]]} />
  <Layer tone="d2" points={[[244, 720], [250, 440], [270, 392], [300, 356], [322, 304], [352, 282], [392, 280]]} close={side} grows={[[1.6, "tubes", lilac, 0.6], [2.5, "coral", orange, 0.8], [3.4, "fan", rose, 0.9], [4.3, "table", red, 0.7], [5.3, "coral", pink, 0.9]]} />
  <Layer tone="d3" points={[[-6, 386], [30, 392], [58, 430], [80, 480], [104, 530], [110, 720]]} close="H-6Z" grows={[[0.5, "fan", red, 1.2], [1.5, "tubes", rose, 0.85], [2.4, "coral", orange, 0.95], [3.3, "fan", lilac, 0.8]]} />
  <Layer tone="d3" points={[[276, 720], [286, 520], [310, 468], [338, 424], [366, 400], [392, 398]]} close={side} grows={[[1.7, "coral", pink, 0.8], [2.6, "brain", rust, 0.8], [3.4, "coral", lilac, 1.05], [4.4, "fan", orange, 1.15]]} />
</>;
