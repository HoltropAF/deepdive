import { floor, Layer, lilac, orange, pink, red, rose, rust } from "./growth";
import { School } from "./water";

// A ship on the bottom, leaning over, with a reef growing on her deck.
export const Ship = () => <>
  <Layer tone="d1" wild={0.6} points={[[-6, 330], [70, 306], [150, 330], [250, 322], [330, 290], [392, 296]]} close={floor} /><School x={270} y={224} many={20} /><School x={30} y={204} k={0.7} many={9} />
  <g transform="rotate(6 190 380)">
    <path d="M44 372V196M44 214L4 300M44 214L112 352M28 236H60M326 356V214M326 230L262 340M326 230L384 330M312 250H340" className="masts" strokeLinecap="round" fill="none" />
    <Layer tone="d2" bare points={[[146, 292], [146, 250], [147, 206], [196, 203], [246, 206], [247, 250], [247, 292]]} close="Z" grows={[[2.3, "coral", pink, 0.55], [3.4, "fan", lilac, 0.6]]} />
    <Layer tone="d2" bare points={[[84, 384], [84, 330], [85, 282], [146, 279], [220, 279], [292, 282], [293, 330], [293, 384]]} close="Z" grows={[[2.3, "fan", rose, 0.7], [5, "coral", orange, 0.6], [4.6, "whips", lilac, 0.4]]} />
    <path d="M112 312h27v25h-27zM166 312h27v25h-27zM220 312h27v25h-27z" fill="#8fe0e4" opacity=".6" /><path d="M170 226h20v18h-20zM204 226h20v18h-20z" fill="#8fe0e4" opacity=".4" />
    <Layer tone="d3" points={[[-40, 366], [30, 374], [110, 380], [200, 382], [290, 376], [370, 364], [430, 350]]} close="L424 560L-30 580Z" wild={0.8} grows={[[0.9, "coral", red, 0.85], [1.4, "table", rose, 0.55], [2.3, "tubes", lilac, 0.55], [3.2, "coral", pink, 0.6], [4.2, "fan", orange, 0.75], [4.9, "coral", lilac, 0.75], [5.4, "fan", rose, 0.85]]} />
    <path d="M-40 368L30 376L110 382L200 384L290 378L370 366L430 352" stroke="#c9704c" strokeWidth="5" strokeLinejoin="round" fill="none" opacity=".85" /><path d="M-36 470Q190 492 430 452" stroke="#dff8ff" strokeOpacity=".07" strokeWidth="3" fill="none" />
    <g className="holes">{[40, 112, 184, 256].map((x) => <circle key={x} cx={x} cy={432} r="11" />)}</g><path d="M306 416L338 408L350 432L366 446L344 474L322 466L304 478L294 446Z" fill="#02141a" opacity=".6" />
  </g>
  <Layer tone="d4" points={[[-6, 500], [60, 484], [130, 512], [220, 526], [300, 504], [392, 480]]} close={floor} grows={[[0.5, "fan", lilac, 1.15], [1.2, "coral", red, 0.95], [2.1, "brain", rust, 0.8], [4.2, "tubes", rose, 0.8], [4.8, "coral", orange, 1.15]]} />
</>;
