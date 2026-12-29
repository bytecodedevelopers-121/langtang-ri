import { aboutIcons, type AboutIconName } from "./about-icons";

/** `name` comes from the admin. Takes its colour from the text colour. */
export function AboutIcon({ name, className }: { name: string; className?: string }) {
  const { viewBox, stroked, paths } = aboutIcons[Object.hasOwn(aboutIcons, name) ? (name as AboutIconName) : "mission"];
  const paint = stroked
    ? ({ fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const)
    : { fill: "currentColor" };
  return (
    <svg viewBox={viewBox} aria-hidden="true" className={className} {...paint}>
      {paths.map((path) => <path key={path} d={path} />)}
    </svg>
  );
}
