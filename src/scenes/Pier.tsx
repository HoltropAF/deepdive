import { floor, Layer, lilac, orange, pink, Post, red, rose, rust } from "./growth";
import { School } from "./water";

// Under a pier: rows of posts, further away in the blue, all grown over.
export const Pier = () => <>
  <path d="M0 30H384" stroke="#dff8ff" strokeOpacity=".4" strokeWidth="2" />
  {[150, 206, 256].map((x) => <Post key={x} x={x} wide={12} tone="d1" foot={520} wild={0.4} />)}
  <School x={150} y={250} many={16} />
  <path d="M84 72H312V84H84z" className="far" />
  <Post x={86} wide={20} tone="d2" foot={560} grows={[[2.2, "fan", rose, 0.6], [3.4, "coral", lilac, 0.6], [4.7, "coral", orange, 0.55], [12.2, "fan", lilac, 0.65], [13.3, "coral", pink, 0.6], [14.5, "tubes", rose, 0.5]]} />
  <Post x={292} wide={20} tone="d2" foot={560} grows={[[2, "coral", pink, 0.6], [3.2, "fan", orange, 0.65], [4.6, "tubes", lilac, 0.5], [12.6, "coral", red, 0.6], [13.8, "fan", rose, 0.65]]} />
  <Layer tone="d3" points={[[-6, 486], [70, 476], [150, 500], [250, 498], [320, 474], [392, 470]]} close={floor} grows={[[1.3, "coral", orange, 0.75], [2.2, "brain", lilac, 0.7], [3.1, "fan", rose, 0.7], [3.9, "brain", rust, 0.7]]} />
  <Post x={-14} wide={52} tone="d4" foot={650} grows={[[11.6, "fan", rose, 0.95], [12.6, "tubes", orange, 0.75], [13.5, "coral", pink, 1], [14.6, "fan", lilac, 1.1], [15.5, "coral", red, 1]]} />
  <Post x={350} wide={54} tone="d4" foot={650} grows={[[1.7, "coral", orange, 1], [2.7, "fan", rose, 1.15], [3.7, "coral", red, 0.95], [4.6, "tubes", lilac, 0.75], [5.4, "fan", pink, 0.9]]} />
  <Layer tone="d5" points={[[-6, 556], [90, 548], [190, 568], [290, 556], [392, 544]]} close={floor} grows={[[1.2, "brain", rust, 0.9], [3.2, "coral", orange, 0.9]]} />
</>;
