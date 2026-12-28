import type { IconType } from "react-icons";
import {
  LuHouse,
  LuBookOpen,
  LuClipboardList,
  LuClipboardCheck,
  LuCalendar,
  LuChartBar,
  LuAward,
  LuSettings,
  LuSparkles,
  LuLightbulb,
  LuBook,
} from "react-icons/lu";

export type NavItem = {
  name: string;
  href: string;
  icon: IconType;
  /**
   * Only meaningful to a student who belongs to a center: the work and notes
   * their tutors send. Everyone else would see an empty page, so the item is
   * hidden until the student has an active membership.
   */
  requiresCenter?: boolean;
};

export type NavGroup = {
  label: string;
  items: readonly NavItem[];
};

export const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: "Study",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LuHouse },
      { name: "Classroom", href: "/classroom", icon: LuBookOpen },
      { name: "Flashcards", href: "/flashcards", icon: LuSparkles },
      // { name: "Library", href: "/library", icon: LuBook },
      // The novels are the Literature in English shelf of the library, which
      // the backend shelves for every track.
      { name: "Novel", href: "/library/literature-in-english", icon: LuBook },
    ],
  },
  {
    label: "Practice",
    items: [
      { name: "Practice", href: "/practice", icon: LuClipboardCheck },
      {
        name: "Assigned",
        href: "/assigned",
        icon: LuClipboardList,
        requiresCenter: true,
      },
      {
        name: "Recommendations",
        href: "/recommendations",
        icon: LuLightbulb,
        requiresCenter: true,
      },
      { name: "Study Plan", href: "/study-plan", icon: LuCalendar },
    ],
  },
  {
    label: "Insights",
    items: [
      { name: "Performance", href: "/performance", icon: LuChartBar },
      { name: "Achievements", href: "/achievements", icon: LuAward },
    ],
  },
];

/**
 * The groups to render for this student. Center-only items are dropped unless
 * `hasCenter`, and a group left with no items is dropped too, so no empty
 * heading is left behind.
 */
export function navGroupsFor(hasCenter: boolean): readonly NavGroup[] {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => hasCenter || !item.requiresCenter),
  })).filter((group) => group.items.length > 0);
}

export const SETTINGS_ITEM = {
  name: "Settings",
  href: "/settings",
  icon: LuSettings,
} as const;
