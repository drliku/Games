import { BarChart3, Home, Map, Puzzle, Settings, Swords, Trophy, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Shown in the mobile bottom bar. */
  mobile: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", icon: Home, mobile: true },
  { href: "/learn", label: "Learn", icon: Map, mobile: true },
  { href: "/practice", label: "Practice", icon: Swords, mobile: true },
  { href: "/puzzles", label: "Puzzles", icon: Puzzle, mobile: true },
  { href: "/achievements", label: "Achievements", icon: Trophy, mobile: false },
  { href: "/progress", label: "My Progress", icon: BarChart3, mobile: true },
  { href: "/settings", label: "Settings", icon: Settings, mobile: false },
];

export function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`) || (href === "/learn" && pathname.startsWith("/lesson"));
}
