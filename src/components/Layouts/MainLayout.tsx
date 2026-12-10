import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../Organisms/Sidebar";
import MobileNav from "../Organisms/MobileNav";
import ChatSidebar from "../Organisms/ChatSidebar";
import ChatBubbleButton from "../Molecules/ChatBubbleButton";

const MainLayout = () => {
    // Chat terbuka secara default di desktop, tertutup di layar kecil
    // agar panel chat 480px tidak menutupi konten mobile.
    const [isChatOpen, setIsChatOpen] = useState(
        () => typeof window !== "undefined" && window.innerWidth >= 1024,
    );

    return (
        <div className="relative flex h-dvh w-full flex-col min-[721px]:flex-row bg-base-bg overflow-hidden">
            {/* Left Sidebar (desktop) */}
            <Sidebar />

            {/* Main Content Area */}
            <main
                className={`flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto transition-all duration-300 ${
                    isChatOpen ? "lg:pr-132" : ""
                }`}
            >
                <Outlet />
                {/* Spacer agar konten tidak tertutup bottom nav floating (≤720px) */}
                <div aria-hidden="true" className="h-24 min-[721px]:hidden" />
            </main>

            {/* Bottom Navigation (mobile) */}
            <MobileNav />

            {/* Right AI Chat Sidebar */}
            <ChatSidebar isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

            {/* Floating Chat Open Button (Only visible when chat is closed) */}
            {!isChatOpen && <ChatBubbleButton onClick={() => setIsChatOpen(true)} />}
        </div>
    );
};

export default MainLayout;
