// A buddy in one of the twenty places, with the animals you met together.
import type { Scene } from "../scenery";
import { pictureOf } from "../wildlife";
import { Swimmer } from "./Portraits";

const Place = ({ at: [x, y, width, tilt, left], far, ...who }: { at: Scene["buddy"]; far?: boolean; name: string; look?: number }) =>
  <g transform={`translate(${x} ${y}) rotate(${tilt} ${width / 2} ${width / 5})${left ? ` translate(${width} 0) scale(-1 1)` : ""}`} opacity={far ? 0.62 : 1}><Swimmer {...who} width={width} height={width * 0.435} /></g>;
export function SceneArt({ scene, name, look, pals = [], small }: { scene: Scene; name: string; look?: number; pals?: string[]; small?: boolean }) {
  return (
    <svg className="scene-art" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <image href={scene.image} width="360" height="200" preserveAspectRatio="none" />
      {scene.you && <Place at={scene.you} far name="you" look={21} />}
      {!small && pals.map((pal, index) => <image key={pal} className="pal" href={pictureOf(pal)} x={scene.pals[index][0]} y={scene.pals[index][1]} width="46" height="34" />)}
      <g style={scene.name === "night" ? { filter: "brightness(1.55)" } : undefined}><Place at={scene.buddy} name={name} look={look} /></g>
    </svg>
  );
}
