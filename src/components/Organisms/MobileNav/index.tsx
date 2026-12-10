import { NavLink } from "react-router-dom";
import { NAV_LINKS } from "../../../constants/navigation";

const MobileNav = () => {
    return (
        <nav
            aria-label="Navigasi utama"
            className="fixed inset-x-4 bottom-4 z-40 mx-auto mb-[env(safe-area-inset-bottom)] flex max-w-md rounded-full bg-primary px-2 py-1.5 shadow-2xl shadow-primary/40 min-[721px]:hidden"
        >
            {NAV_LINKS.map((link) => {
                const Icon = link.icon;

                if (link.disabled) {
                    return (
                        <div
                            key={link.to}
                            aria-disabled="true"
                            className="flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-white/40 opacity-60"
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
                        className="flex min-h-14 flex-1 items-center justify-center"
                    >
                        {({ isActive }) => (
                            <span
                                className={`flex flex-col items-center justify-center gap-1 rounded-full px-3 py-1.5 transition-colors ${
                                    isActive
                                        ? "bg-white/20 text-white shadow-inner"
                                        : "text-white/75 hover:text-white"
                                }`}
                            >
                                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} aria-hidden="true" />
                                <span className="text-[11px] font-medium leading-none">{link.label}</span>
                            </span>
                        )}
                    </NavLink>
                );
            })}
        </nav>
    );
};

export default MobileNav;
