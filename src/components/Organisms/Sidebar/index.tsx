import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import logoSvg from "../../../assets/icons/logo.svg";
import NavItem from "../../Molecules/NavItem";
import { NAV_LINKS } from "../../../constants/navigation";
import { useAuth } from "../../../hooks/useAuth";

const Sidebar = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    return (
        <aside className="hidden min-[721px]:flex flex-col items-center justify-between m-4 rounded-3xl bg-primary py-6 px-3 shadow-2xl shadow-primary/40 w-18 shrink-0 z-10">
            {/* Logo */}
            <div className="flex flex-col items-center gap-6 w-full">
                <div className="flex items-center justify-center w-11 h-11 rounded-xl mb-2">
                    <img src={logoSvg} alt="Money Tracker Logo" className="w-10" />
                </div>

                {/* Nav Links */}
                <nav aria-label="Navigasi utama" className="flex flex-col items-center gap-2 w-full">
                    {NAV_LINKS.map((link) => (
                        <NavItem
                            key={link.to}
                            to={link.to}
                            label={link.label}
                            icon={link.icon}
                            disabled={link.disabled}
                        />
                    ))}
                </nav>
            </div>

            {/* Logout */}
            <button
                type="button"
                title="Logout"
                aria-label="Logout"
                onClick={async () => {
                    await logout();
                    navigate("/login", { replace: true });
                }}
                className="group relative flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white/70 cursor-pointer"
            >
                <LogOut size={22} color="var(--color-base-bg)" strokeWidth={1.8} className="transition-transform duration-200 group-hover:scale-110" />
                <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 z-50">
                    Logout
                </span>
            </button>
        </aside>
    );
};

export default Sidebar;
