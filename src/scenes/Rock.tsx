import { floor, Layer, lilac, orange, pink, red, rose, rust, side } from "./growth";
import { School } from "./water";

// A big rock that rises from the bottom, and another one far away.
export const Rock = () => <>
  <Layer tone="d1" wild={0.6} points={[[222, 720], [246, 560], [274, 400], [298, 326], [318, 312], [340, 350], [366, 430], [392, 480]]} close={side} />
  <School x={232} y={226} many={22} /><School x={14} y={300} k={0.7} many={9} />
  <Layer tone="d2" points={[[-6, 570], [36, 510], [66, 430], [84, 356], [108, 296], [136, 252], [162, 262], [182, 322], [214, 376], [246, 438], [290, 506], [344, 552], [392, 572]]} close={floor} grows={[[2.3, "coral", rose, 0.7], [3.2, "table", orange, 0.6], [4.2, "fan", lilac, 0.8], [5.1, "coral", pink, 0.8], [5.9, "fan", red, 0.75], [7, "coral", orange, 0.85], [8, "fan", rose, 1], [9, "table", lilac, 0.7], [10, "coral", red, 0.8]]} />
  <Layer tone="d3" points={[[-6, 520], [32, 470], [62, 404], [92, 372], [118, 402], [140, 462], [178, 506], [230, 548], [300, 580], [392, 590]]} close={floor} grows={[[1.2, "fan", red, 1], [2.2, "tubes", lilac, 0.75], [3, "coral", orange, 0.95], [4, "brain", rust, 0.7], [5, "fan", rose, 1.05], [6, "coral", pink, 0.9], [7.1, "brain", lilac, 0.8], [8, "coral", red, 0.8]]} />
  <Layer tone="d4" points={[[-6, 560], [60, 520], [120, 540], [200, 586], [300, 600], [392, 570]]} close={floor} grows={[[0.8, "coral", orange, 1.2], [1.7, "tubes", rose, 0.9], [4.6, "fan", lilac, 1.2]]} />
</>;
