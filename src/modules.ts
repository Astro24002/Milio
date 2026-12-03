import {
  LayoutDashboard,
  KanbanSquare,
  FlaskConical,
  Send,
  HeartPulse,
  HeartHandshake,
  MessagesSquare,
  NotebookPen,
  Trophy,
  ChartNoAxesCombined,
  Settings2,
} from "lucide-react";

export const modules = [
  {
    id: "overview",
    name: "总览",
    english: "Overview",
    icon: LayoutDashboard,
    color: "green",
  },
  {
    id: "projects",
    name: "项目看板",
    english: "Projects",
    icon: KanbanSquare,
    color: "green",
  },
  {
    id: "research",
    name: "科研看板",
    english: "Research",
    icon: FlaskConical,
    color: "blue",
  },
  {
    id: "submissions",
    name: "投稿管理",
    english: "Submissions",
    icon: Send,
    color: "violet",
  },
  {
    id: "health",
    name: "健康管理",
    english: "Health",
    icon: HeartPulse,
    color: "rose",
  },
  {
    id: "wellbeing",
    name: "心灵关怀",
    english: "Wellbeing",
    icon: HeartHandshake,
    color: "amber",
  },
  {
    id: "mentorship",
    name: "向上管理",
    english: "Mentorship",
    icon: MessagesSquare,
    color: "blue",
  },
  {
    id: "reflection",
    name: "每日复盘",
    english: "Daily reflection",
    icon: NotebookPen,
    color: "green",
  },
  {
    id: "achievements",
    name: "成就殿堂",
    english: "Achievements",
    icon: Trophy,
    color: "amber",
  },
  {
    id: "data",
    name: "数据管理",
    english: "Data dashboard",
    icon: ChartNoAxesCombined,
    color: "violet",
  },
  {
    id: "settings",
    name: "系统设置",
    english: "Settings",
    icon: Settings2,
    color: "neutral",
  },
] as const;

export type Module = (typeof modules)[number];
export type ModuleId = Module["id"];
export function findModule(id: string): Module {
  return modules.find((item) => item.id === id) ?? modules[0];
}
