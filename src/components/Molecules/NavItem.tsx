import { NavLink } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { useDisplaySettings } from "../../hooks/useDisplaySettings";

interface NavItemProps {
    to: string;
    label: string;
    icon: LucideIcon;
    disabled?: boolean;
}

const NavItem = ({ to, label, icon: Icon, disabled }: NavItemProps) => {
    const { t } = useDisplaySettings();
    if (disabled) {
        return (
            <div
                title={t("nav.disabled", { label })}
                aria-disabled="true"
                className="group relative flex items-center justify-center w-11 h-11 rounded-xl opacity-40 cursor-not-allowed"
            >
                <Icon size={22} color="var(--color-base-bg)" strokeWidth={1.8} />
                <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 z-50">
                    {t("nav.comingSoon", { label })}
                </span>
            </div>
        );
    }

    return (
        <NavLink
            to={to}
            end={to === "/"}
            title={label}
            className={({ isActive }) =>
                // Latar aktif digambar indikator meluncur di Sidebar,
                // di sini cukup hover dan ketebalan ikon.
                `group relative flex items-center justify-center w-11 h-11 rounded-xl transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-white/70 ${
                    isActive ? "" : "hover:bg-white/10"
                }`
            }
        >
            {({ isActive }) => (
                <>
                    <Icon
                        size={22}
                        className="transition-transform duration-200 group-hover:scale-110"
                        color="var(--color-base-bg)"
                        strokeWidth={isActive ? 2.5 : 1.8}
                    />
                    {/* Tooltip */}
                    <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 z-50">
                        {label}
                    </span>
                </>
            )}
        </NavLink>
    );
};

export default NavItem;
