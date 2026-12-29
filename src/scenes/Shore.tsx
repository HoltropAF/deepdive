import { floor, Layer, lilac, orange, pink, red, rose, rust, side } from "./growth";
import { School, surface } from "./water";

// In from the shore: down the ladder, along a slope of sand.
export const Shore = () => <>
  {surface}
  <Layer tone="d1" wild={0.6} points={[[-6, 300], [90, 330], [190, 372], [290, 396], [392, 402]]} close={floor} /><School x={284} y={236} many={16} />
  <Layer tone="d2" points={[[-6, 214], [26, 226], [54, 272], [92, 310], [132, 352], [190, 400], [240, 430]]} close="V720H0Z" grows={[[1, "fan", lilac, 0.8], [1.7, "coral", pink, 0.8], [2.5, "tubes", rose, 0.6], [3.3, "coral", orange, 0.75], [4.2, "table", red, 0.6]]} />
  <g stroke="#d5e9ec" strokeLinecap="round" fill="none"><path d="M232 -6V396M262 -6V404" strokeWidth="5" strokeOpacity=".75" /><path d={Array.from({ length: 12 }, (_, one) => `M232 ${22 + one * 32}H262`).join("")} strokeWidth="4" strokeOpacity=".55" /></g>
  <Layer tone="sand1" wild={0} points={[[-6, 352], [80, 366], [180, 398], [280, 424], [392, 432]]} close={floor} /><path d="M30 392q40 4 70 16t74 20 84 18 100 8M10 424q50 6 90 18t100 22 120 14" stroke="#fff" strokeOpacity=".1" strokeWidth="2.5" fill="none" strokeLinecap="round" />
  <Layer tone="d2" points={[[84, 720], [92, 470], [112, 444], [140, 436], [168, 452], [184, 484], [190, 720]]} close={side} grows={[[1.6, "brain", rust, 0.6], [2.5, "coral", red, 0.7], [3.3, "fan", lilac, 0.7], [4.1, "tubes", rose, 0.5]]} />
  <Layer tone="d3" points={[[300, 720], [310, 520], [334, 474], [364, 456], [392, 462]]} close={side} grows={[[1.6, "brain", lilac, 0.7], [2.2, "coral", red, 0.95], [3, "fan", rose, 1]]} />
  <Layer tone="sand2" wild={0} points={[[-6, 494], [100, 502], [220, 522], [310, 520], [392, 512]]} close={floor} />
</>;
