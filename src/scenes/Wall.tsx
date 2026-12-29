import { Layer, lilac, orange, pink, red, rose, rust, side } from "./growth";
import { School } from "./water";

// A steep wall full of corals, with the deep next to it.
export const Wall = () => <>
  <Layer tone="d1" wild={0.4} points={[[-6, 326], [40, 334], [80, 436], [106, 540], [132, 720]]} close="H-6Z" />
  <School x={36} y={226} many={20} />
  <Layer tone="d2" points={[[196, 720], [222, 640], [212, 580], [244, 510], [236, 440], [264, 390], [252, 322], [284, 262], [276, 206], [306, 150], [330, 112], [392, 76]]} close={side} grows={[[3.9, "coral", rose, 0.8], [5.1, "fan", lilac, 1.05], [6.1, "table", orange, 0.7], [7, "coral", red, 0.8], [8.1, "fan", rose, 0.9], [9, "tubes", lilac, 0.65]]} />
  <Layer tone="d3" points={[[262, 720], [284, 640], [270, 580], [302, 500], [290, 430], [320, 370], [306, 302], [338, 250], [330, 200], [358, 156], [392, 130]]} close={side} grows={[[3, "coral", orange, 1], [4, "fan", red, 1.25], [5, "brain", rust, 0.9], [5.3, "tubes", rose, 0.8], [6.1, "coral", pink, 1.15], [7.1, "table", rose, 0.75], [8, "fan", lilac, 1.05]]} />
  <Layer tone="d4" points={[[318, 720], [342, 620], [326, 540], [354, 470], [338, 400], [366, 340], [356, 292], [392, 246]]} close={side} grows={[[2.9, "fan", rose, 1.35], [3.9, "coral", red, 1.3], [5, "tubes", lilac, 1], [5.9, "coral", orange, 0.95]]} />
</>;
