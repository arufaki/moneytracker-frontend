import { NavLink, useLocation } from "react-router-dom";
import { NAV_LINKS } from "../../../constants/navigation";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

/**
 * Nav bawah mobile, 5 tujuan utama. Indikator aktif berupa pill
 * yang meluncur mengikuti halaman (transform saja), bukan latar
 * yang berpindah mendadak dari ikon ke ikon.
 */
const MobileNav = () => {
    const { pathname } = useLocation();
    const { t } = useDisplaySettings();
    const activeIndex = NAV_LINKS.findIndex((link) =>
        link.to === "/" ? pathname === "/" : pathname.startsWith(link.to),
    );

    return (
        <nav
            aria-label={t("nav.main")}
            className="fixed inset-x-4 bottom-4 z-40 mx-auto mb-[env(safe-area-inset-bottom)] flex max-w-md rounded-full bg-primary px-2 py-1.5 shadow-2xl shadow-primary/40 min-[721px]:hidden"
        >
            {activeIndex >= 0 && (
                <span
                    aria-hidden="true"
                    className="absolute top-1.5 bottom-1.5 left-2 rounded-full bg-white/20 shadow-inner transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                    style={{
                        width: `calc((100% - 1rem) / ${NAV_LINKS.length})`,
                        transform: `translateX(${activeIndex * 100}%)`,
                    }}
                />
            )}
            {NAV_LINKS.map((link) => {
                const Icon = link.icon;

                if (link.disabled) {
                    return (
                        <div key={link.to} aria-disabled="true" className="relative flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-white/40 opacity-60">
                            <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                            <span className="text-[11px] font-medium leading-none">{t(link.labelKey)}</span>
                        </div>
                    );
                }

                return (
                    <NavLink key={link.to} to={link.to} end={link.to === "/"} aria-label={t(link.labelKey)} title={t(link.labelKey)} className="relative flex min-h-14 min-w-0 flex-1 items-center justify-center">
                        {({ isActive }) => (
                            <span
                                className={`flex max-w-full flex-col items-center justify-center gap-1 rounded-3xl px-2.5 py-1.5 transition-colors ${
                                    isActive ? "text-white" : "text-white/75 hover:text-white"
                                }`}
                            >
                                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} aria-hidden="true" />
                            </span>
                        )}
                    </NavLink>
                );
            })}
        </nav>
    );
};

export default MobileNav;
