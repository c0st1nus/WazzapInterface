import { Home, Settings, MessageSquare, Phone } from "lucide-react";

export interface SidebarItem {
  label: string;
  href?: string;
  icon?: any;
  children?: SidebarItem[];
  badge?: string | number;
}

export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "Wazzap Admin",
  description: "Admin Dashboard for Wazzap Application",
  icon: "/favicon.ico",
  sidebarItems: [
    {
      label: "Чат",
      href: "/chat",
      icon: MessageSquare,
    },
    {
      label: "Дашборды",
      href: "/dashboard",
      icon: Home,
    },
    {
      label: "Каналы",
      href: "/channels",
      icon: Phone,
    },
    {
      label: "Настройки",
      href: "/settings",
      icon: Settings,
    },
  ] as SidebarItem[],
};
