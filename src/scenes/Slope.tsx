import { floor, Layer, lilac, orange, pink, red, rose, rust } from "./growth";
import { School } from "./water";

// A reef that starts near the shore and runs down into the blue.
export const Slope = () => <>
  <Layer tone="d1" wild={0.7} points={[[-6, 196], [60, 236], [130, 290], [210, 362], [300, 440], [392, 520]]} close={floor} /><School x={268} y={250} many={24} /><School x={176} y={210} k={0.6} many={8} />
  <Layer tone="d2" points={[[-6, 262], [46, 278], [92, 322], [140, 372], [196, 420], [250, 474], [320, 530], [392, 572]]} close={floor} grows={[[0.7, "whips", lilac, 0.85], [1.4, "coral", pink, 0.85], [2.2, "tubes", rose, 0.8], [3, "fan", orange, 0.9], [3.9, "whips", rose, 0.75], [4.7, "coral", lilac, 0.85], [5.6, "table", orange, 0.7]]} />
  <Layer tone="d3" points={[[-6, 356], [40, 364], [84, 406], [126, 450], [178, 494], [240, 536], [310, 574], [392, 600]]} close={floor} grows={[[0.5, "coral", orange, 1.15], [1.3, "whips", rose, 1], [2, "brain", rust, 0.9], [2.7, "fan", lilac, 1.1], [3.7, "coral", red, 0.95], [4.7, "tubes", lilac, 0.75], [5.6, "fan", pink, 0.9]]} />
  <Layer tone="d4" points={[[-6, 462], [50, 474], [106, 520], [170, 560], [260, 594], [392, 624]]} close={floor} grows={[[0.6, "fan", red, 1.3], [1.6, "tubes", rose, 0.95], [2.6, "coral", orange, 0.95]]} />
</>;
