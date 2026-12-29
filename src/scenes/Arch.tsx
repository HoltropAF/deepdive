import { floor, Layer, lilac, orange, pink, type Point, red, rose, rust } from "./growth";
import { School } from "./water";

// A gate in the reef with light behind it.
export const Arch = () => <>
  <path d="M96 500C84 372 108 282 174 262C244 250 290 300 292 372C294 418 284 460 276 500Z" fill="#8fe6ef" opacity=".3" /><path d="M126 500C114 392 134 312 184 296C236 286 264 326 264 384C264 428 258 460 252 500Z" fill="#c9f7fa" opacity=".24" />
  <School x={150} y={330} k={0.9} many={12} />
  <Layer tone="d2" points={[[-6, 236], [40, 196], [104, 182], [168, 166], [232, 176], [300, 186], [350, 200], [392, 232]]} close={floor} hole={[[108, 720], [94, 560], [92, 460], [98, 370], [128, 292], [184, 262], [244, 278], [280, 340], [288, 420], [278, 540], [270, 720]].reverse() as Point[]} grows={[[0.9, "fan", rose, 0.8], [1.8, "coral", orange, 0.7], [2.8, "whips", lilac, 0.5], [3.7, "coral", pink, 0.8], [4.7, "tubes", rose, 0.55], [5.7, "coral", red, 0.8], [-3.2, "fan", lilac, 0.6], [-7, "coral", orange, 0.65]]} />
  <Layer tone="d3" points={[[-6, 268], [34, 274], [54, 340], [62, 410], [78, 466], [130, 500], [192, 508], [252, 502], [304, 470], [324, 410], [332, 340], [356, 280], [392, 262]]} close={floor} grows={[[1, "table", orange, 0.6], [1.9, "fan", red, 1.05], [3, "coral", rose, 0.85], [4, "tubes", lilac, 0.75], [4.9, "brain", rust, 0.7], [6.2, "coral", orange, 0.6], [7.2, "brain", lilac, 0.75], [8, "coral", pink, 0.95], [9, "fan", rose, 1], [10.1, "whips", lilac, 0.6], [11, "coral", red, 0.75]]} />
  <Layer tone="d4" points={[[-6, 520], [70, 528], [160, 552], [250, 548], [330, 520], [392, 516]]} close={floor} grows={[[0.5, "coral", orange, 1.15], [1.3, "brain", rust, 0.9], [4, "fan", red, 1.15], [4.7, "coral", pink, 1.1]]} />
</>;
