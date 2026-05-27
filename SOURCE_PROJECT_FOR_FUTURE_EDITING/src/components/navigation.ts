export interface NavItem {
  path: string;
  label: string;
  hint: string;
}

export const primaryNav: NavItem[] = [
  { path: "/", label: "Home", hint: "Dashboard" },
  { path: "/ideas", label: "Ideas", hint: "Ideas Board" },
  { path: "/budget", label: "Budget", hint: "Production Budget Planner" },
  { path: "/marketing", label: "Marketing", hint: "Social Media Planner" },
  { path: "/messages", label: "Messages", hint: "Internal Messages" }
];
