import { LayoutDashboard, Wallet, Tag, History, Settings } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { TranslationKey } from "../i18n/dictionary";

export interface NavLinkItem {
    to: string;
    labelKey: TranslationKey;
    icon: LucideIcon;
    disabled?: boolean;
}

export const NAV_LINKS: NavLinkItem[] = [
    { to: "/", labelKey: "nav.dashboard", icon: LayoutDashboard },
    { to: "/wallets", labelKey: "nav.wallets", icon: Wallet },
    { to: "/categories", labelKey: "nav.categories", icon: Tag },
    { to: "/history", labelKey: "nav.history", icon: History },
    { to: "/settings", labelKey: "nav.settings", icon: Settings },
];
