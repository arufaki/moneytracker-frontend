import { NavLink } from "react-router-dom";
import { NAV_LINKS } from "../../../constants/navigation";

const MobileNav = () => {
    return (
        <nav
            aria-label="Navigasi utama"
            className="fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,23,42,0.06)] lg:hidden"
        >
            {NAV_LINKS.map((link) => {
                const Icon = link.icon;

                if (link.disabled) {
                    return (
                        <div
                            key={link.to}
                            aria-disabled="true"
                            className="flex min-h-14 flex-1 flex-col items-center justify-center gap-1 py-2 text-slate-400 opacity-50"
                        >
                            <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                            <span className="text-[11px] font-medium leading-none">{link.label}</span>
                        </div>
                    );
                }

                return (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        end={link.to === "/"}
                        aria-label={link.label}
                        className={({ isActive }) =>
                            `flex min-h-14 flex-1 flex-col items-center justify-center gap-1 py-2 transition-colors ${
                                isActive ? "text-primary" : "text-slate-500 hover:text-slate-700"
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} aria-hidden="true" />
                                <span className="text-[11px] font-medium leading-none">{link.label}</span>
                            </>
                        )}
                    </NavLink>
                );
            })}
        </nav>
    );
};

export default MobileNav;
