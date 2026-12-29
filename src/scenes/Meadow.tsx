import { floor, Grass, Layer, lilac, orange, pink, type Point, red, rust } from "./growth";
import { School, surface } from "./water";

// The first metres: sea grass in the sun, and a marker buoy on its way up.
export const Meadow = () => {
  const back: Point[] = [[-6, 356], [90, 346], [190, 362], [290, 350], [392, 342]];
  const middle: Point[] = [[-6, 420], [90, 410], [190, 428], [290, 416], [392, 408]];
  const front: Point[] = [[-6, 500], [90, 490], [190, 508], [290, 498], [392, 488]];
  return <>
    {surface}<School x={40} y={232} many={16} />
    <path d="M258 236C262 300 246 360 252 424" stroke="#e8f6f8" strokeOpacity=".7" strokeWidth="1.8" fill="none" /><path d="M247 166Q258 154 269 166L267 236H249Z" fill={red} /><path d="M248 186h20v9h-20z" fill="#fff" opacity=".6" /><path d="M247 166Q258 154 269 166L268 184Q262 164 247 166Z" fill="#fff" opacity=".22" />
    <g fill="none" stroke="#e8f6f8" strokeOpacity=".55" strokeWidth="1.6"><circle cx="276" cy="262" r="5" /><circle cx="283" cy="244" r="3.4" /><circle cx="272" cy="284" r="3" /></g>
    <Grass points={back} many={70} tone="d1" high={0.8} /><Layer tone="d1" wild={0} points={back} close={floor} />
    <Grass points={middle} many={80} tone="d2" /><Layer tone="d2" wild={0.3} points={middle} close={floor} grows={[[0.8, "brain", rust, 0.7], [3.4, "coral", pink, 0.6]]} />
    <Grass points={front} many={76} tone="d3" high={1.25} /><Layer tone="d3" wild={0.3} points={front} close={floor} grows={[[0.4, "fan", lilac, 0.9], [2.2, "brain", rust, 0.8], [3.7, "coral", orange, 0.9]]} />
  </>;
};
