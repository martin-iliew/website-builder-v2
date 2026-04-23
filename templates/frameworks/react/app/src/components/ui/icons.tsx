import type { SVGProps } from "react";
import type { LucideIcon } from "lucide-react";
// 1. Import lucide icons here:
import { Menu, X } from "lucide-react";

type SvgComponent = React.FC<SVGProps<SVGSVGElement>> | LucideIcon;

// const localIcons = import.meta.glob<{ default: SvgComponent }>(
//   "../../assets/icons/*.svg",
//   { query: "?react", eager: true }
// );

// 2. Add them to this registry to make them available:
const lucideRegistry: Record<string, SvgComponent> = {
  menu: Menu,
  close: X,
};

const registry: Record<string, SvgComponent> = {
  // ...Object.fromEntries(
  //   Object.entries(localIcons).map(([path, mod]) => [
  //     path.replace(/^.*\//, "").replace(/\.svg$/, ""),
  //     mod.default,
  //   ])
  // ),
  ...lucideRegistry,
};

export interface IconProps extends SVGProps<SVGSVGElement> {
  variant: string;
}

export function Icon({ variant, ...props }: IconProps) {
  const SvgIcon = registry[variant];

  if (!SvgIcon) return null;

  return <SvgIcon aria-hidden="true" focusable="false" {...props} />;
}
