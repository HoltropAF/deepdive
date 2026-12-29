import { floor, Layer, lilac, orange, pink, red, rose, rust, side } from "./growth";
import { School, ripples } from "./water";

// A sandy bottom, with or without a field of garden eels.
const Eels = () => <g stroke="#d9d6cf" strokeWidth="4.4" strokeLinecap="round" fill="none">{[[52, 422, 30], [82, 436, 38], [106, 418, 26], [292, 428, 36], [318, 414, 28], [344, 434, 40], [262, 448, 30], [140, 446, 32]].map(([x, y, h]) => <g key={x}><path d={`M${x} ${y}C${x - 5} ${y - h * 0.4} ${x + 6} ${y - h * 0.7} ${x + 1} ${y - h}q2-7 9-5`} /><path d={`M${x} ${y - 7}v.1M${x} ${y - h * 0.45}v.1`} stroke="#4c4640" strokeWidth="2.6" /><path d={`M${x - 9} ${y + 1}q9-5 18 0`} stroke="#02141a" strokeOpacity=".28" strokeWidth="4" /></g>)}</g>;
export const Sand = ({ eels }: { eels: boolean }) => <>
  <Layer tone="d1" wild={0.6} points={[[-6, 330], [56, 324], [120, 348], [210, 356], [300, 330], [392, 326]]} close={floor} /><School x={210} y={226} many={12} />
  <Layer tone="d2" points={[[150, 720], [168, 420], [190, 380], [222, 366], [254, 382], [280, 420], [300, 720]]} close={side} grows={[[1.4, "fan", lilac, 0.55], [2.2, "coral", pink, 0.55], [3, "table", rose, 0.5], [3.7, "coral", orange, 0.55]]} />
  <Layer tone="sand1" wild={0} points={[[-6, 396], [90, 386], [180, 402], [270, 392], [392, 386]]} close={floor} />{ripples}
  {eels && <Eels />}
  <Layer tone="d3" points={[[-10, 470], [22, 452], [56, 470], [84, 520], [96, 720]]} close="H-10Z" grows={[[0.7, "coral", red, 1.05], [1.4, "fan", rose, 0.95], [2.2, "tubes", lilac, 0.75], [2.8, "brain", rust, 0.6]]} />
  <Layer tone="d3" points={[[300, 720], [312, 524], [340, 482], [372, 470], [392, 474]]} close={side} grows={[[1.5, "brain", lilac, 0.7], [2.1, "table", orange, 0.8], [3, "fan", lilac, 1]]} />
  <Layer tone="sand2" wild={0} points={[[-6, 520], [100, 508], [220, 522], [310, 510], [392, 504]]} close={floor} />
</>;
