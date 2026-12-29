import { floor, Layer, lilac, orange, pink, red, rose, rust } from "./growth";
import { School } from "./water";

// Corals everywhere, in hills behind each other.
export const Garden = () => <>
  <Layer tone="d1" wild={0.6} points={[[-6, 300], [48, 288], [108, 330], [192, 356], [270, 326], [336, 292], [392, 306]]} close={floor} />
  <School x={196} y={206} many={16} />
  <Layer tone="d2" points={[[-6, 344], [40, 330], [92, 366], [150, 404], [212, 410], [272, 386], [326, 342], [392, 346]]} close={floor} grows={[[0.7, "table", rose, 0.8], [1.5, "fan", lilac, 0.9], [2.4, "coral", orange, 0.7], [3.2, "brain", lilac, 0.6], [4.5, "table", red, 0.6], [5.3, "coral", pink, 0.85], [6.2, "table", orange, 0.85]]} />
  <Layer tone="d3" points={[[-6, 408], [44, 398], [96, 424], [150, 456], [208, 462], [262, 442], [318, 402], [392, 404]]} close={floor} grows={[[0.5, "coral", red, 1.2], [1.3, "tubes", lilac, 0.85], [2.1, "fan", rose, 1], [2.9, "brain", rust, 0.75], [3.9, "coral", orange, 0.65], [4.8, "table", rose, 0.8], [5.6, "fan", red, 1.15], [6.3, "whips", lilac, 0.8], [6.7, "coral", orange, 1]]} />
  <Layer tone="d4" points={[[-6, 476], [50, 466], [112, 488], [180, 508], [246, 506], [310, 474], [392, 466]]} close={floor} grows={[[0.7, "table", orange, 1.05], [1.5, "coral", pink, 1.05], [2.4, "brain", lilac, 0.8], [3.4, "tubes", rose, 0.7], [4.5, "coral", lilac, 0.95], [5.2, "brain", rust, 0.95], [5.7, "fan", rose, 1.35]]} />
  <Layer tone="d5" points={[[-6, 552], [80, 540], [180, 562], [290, 548], [392, 534]]} close={floor} grows={[[0.4, "fan", red, 1.2], [3.6, "coral", orange, 1.2]]} />
</>;
