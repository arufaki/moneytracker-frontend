import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { CircleHelp } from "lucide-react";
import Sidebar from "../Organisms/Sidebar";
import MobileNav from "../Organisms/MobileNav";
import ChatSidebar from "../Organisms/ChatSidebar";
import HelpDialog from "../Organisms/HelpDialog";
import ChatBubbleButton from "../Molecules/ChatBubbleButton";
import { useDisplaySettings } from "../../hooks/useDisplaySettings";

const MainLayout = () => {
    // Chat terbuka secara default di desktop, tertutup di layar kecil
    // agar panel chat 480px tidak menutupi konten mobile.
    const [isChatOpen, setIsChatOpen] = useState(() => typeof window !== "undefined" && window.innerWidth >= 1024);
    const [isHelpOpen, setIsHelpOpen] = useState(false);
    const [chatPrefill, setChatPrefill] = useState({ text: "", nonce: 0 });
    const location = useLocation();
    const { t } = useDisplaySettings();
    const mainRef = useRef<HTMLElement>(null);

    // Halaman baru mulai dari atas, bukan meneruskan posisi scroll
    // halaman sebelumnya. Animasi masuknya ada di pembungkus Outlet
    // (key per pathname), hanya fade + geser 6px, jadi layout chat
    // dan nav melayang tidak ikut bergerak.
    useEffect(() => {
        mainRef.current?.scrollTo({ top: 0 });
    }, [location.pathname]);

    const handleSelectExample = (text: string) => {
        // Isi input chat saja, jangan kirim otomatis. User memeriksa
        // dulu, terutama untuk contoh pembatalan transaksi.
        setChatPrefill((previous) => ({
            text,
            nonce: previous.nonce + 1,
        }));
        setIsHelpOpen(false);
        setIsChatOpen(true);
    };

    return (
        <div className="relative flex h-dvh w-full flex-col min-[721px]:flex-row bg-base-bg overflow-hidden">
            {/* Left Sidebar (desktop) */}
            <Sidebar />

            {/* Main Content Area */}
            <main ref={mainRef} className={`flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto transition-[padding] duration-300 ease-out motion-reduce:transition-none ${isChatOpen ? "lg:pr-130" : ""}`}>
                <div key={location.pathname} className="min-w-0 motion-safe:animate-page-in">
                    <Outlet />
                </div>
                {/*
                  Spacer agar konten bawah tidak tertutup nav pill mobile,
                  tombol chat melayang, dan tombol bantuan di atasnya.
                  Mobile: bantuan berakhir 208px dari bawah, spacer 224px.
                  Desktop: bantuan berakhir 136px dari bawah, spacer 144px.
                */}
                <div aria-hidden="true" className="h-56 min-[721px]:h-36" />
            </main>

            {/* Bottom Navigation (mobile) */}
            <MobileNav />

            {/* Right AI Chat Sidebar */}
            <ChatSidebar
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
                onOpenHelp={() => setIsHelpOpen(true)}
                prefill={chatPrefill}
            />

            {/* Floating buttons (only visible when chat is closed) */}
            {!isChatOpen && (
                <>
                    {/*
                      Bantuan tepat di atas tombol chat, sejajar tengahnya.
                      Tombol chat h-14 di bottom-24 mobile / bottom-6
                      desktop, jadi bantuan h-11 mulai 12px di atasnya:
                      bottom 164px mobile, 92px desktop.
                    */}
                    <button
                        type="button"
                        onClick={() => setIsHelpOpen(true)}
                        title={t("common.help")}
                        aria-label={t("common.openHelp")}
                        className="fixed right-[22px] bottom-[164px] z-50 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-primary shadow-lg transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-primary/10 motion-safe:animate-dialog-pop-in sm:right-[30px] min-[721px]:bottom-[92px]"
                    >
                        <CircleHelp size={22} aria-hidden="true" />
                    </button>
                    <ChatBubbleButton onClick={() => setIsChatOpen(true)} />
                </>
            )}

            <HelpDialog
                open={isHelpOpen}
                onClose={() => setIsHelpOpen(false)}
                onSelectExample={handleSelectExample}
            />
        </div>
    );
};

export default MainLayout;
