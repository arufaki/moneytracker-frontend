import { LayoutDashboard, Wallet, Tag, History, Settings } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavLinkItem {
    to: string;
    label: string;
    icon: LucideIcon;
    disabled?: boolean;
}

export const NAV_LINKS: NavLinkItem[] = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/wallets", label: "Wallets", icon: Wallet },
    { to: "/categories", label: "Categories", icon: Tag },
    { to: "/history", label: "History", icon: History },
    { to: "/settings", label: "Settings", icon: Settings },
];
