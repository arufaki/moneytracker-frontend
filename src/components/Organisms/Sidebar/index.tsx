import { LogOut } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import logoSvg from "../../../assets/icons/logo.svg";
import NavItem from "../../Molecules/NavItem";
import { NAV_LINKS } from "../../../constants/navigation";
import { useAuth } from "../../../hooks/useAuth";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

const Sidebar = () => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { logout } = useAuth();
    const { t } = useDisplaySettings();
    const activeIndex = NAV_LINKS.findIndex((link) =>
        link.to === "/" ? pathname === "/" : pathname.startsWith(link.to),
    );
    return (
        <aside className="hidden min-[721px]:flex flex-col items-center justify-between m-4 rounded-3xl bg-primary py-6 px-3 shadow-2xl shadow-primary/40 w-18 shrink-0 z-10">
            {/* Logo */}
            <div className="flex flex-col items-center gap-6 w-full">
                <div className="flex items-center justify-center w-11 h-11 rounded-xl mb-2">
                    <img src={logoSvg} alt="Money Tracker Logo" className="w-10" />
                </div>

                {/* Nav Links */}
                <nav aria-label={t("nav.main")} className="relative flex flex-col items-center gap-2 w-full">
                    {/* Indikator aktif meluncur vertikal mengikuti halaman:
                        item 44px + gap 8px per langkah, transform saja. */}
                    {activeIndex >= 0 && (
                        <span
                            aria-hidden="true"
                            className="absolute top-0 left-1/2 h-11 w-11 rounded-xl bg-white/20 shadow-inner transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                            style={{
                                transform: `translate(-50%, ${activeIndex * 52}px)`,
                            }}
                        />
                    )}
                    {NAV_LINKS.map((link) => (
                        <NavItem
                            key={link.to}
                            to={link.to}
                            label={t(link.labelKey)}
                            icon={link.icon}
                            disabled={link.disabled}
                        />
                    ))}
                </nav>
            </div>

            {/* Logout */}
            <button
                type="button"
                title={t("nav.logout")}
                aria-label={t("nav.logout")}
                onClick={async () => {
                    await logout();
                    navigate("/login", { replace: true });
                }}
                className="group relative flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white/70 cursor-pointer"
            >
                <LogOut size={22} color="var(--color-base-bg)" strokeWidth={1.8} className="transition-transform duration-200 group-hover:scale-110" />
                <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 z-50">
                    {t("nav.logout")}
                </span>
            </button>
        </aside>
    );
};

export default Sidebar;
