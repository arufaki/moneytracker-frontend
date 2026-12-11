import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../Organisms/Sidebar";
import MobileNav from "../Organisms/MobileNav";
import ChatSidebar from "../Organisms/ChatSidebar";
import ChatBubbleButton from "../Molecules/ChatBubbleButton";

const MainLayout = () => {
    // Chat terbuka secara default di desktop, tertutup di layar kecil
    // agar panel chat 480px tidak menutupi konten mobile.
    const [isChatOpen, setIsChatOpen] = useState(() => typeof window !== "undefined" && window.innerWidth >= 1024);

    return (
        <div className="relative flex h-dvh w-full flex-col min-[721px]:flex-row bg-base-bg overflow-hidden">
            {/* Left Sidebar (desktop) */}
            <Sidebar />

            {/* Main Content Area */}
            <main className={`flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto transition-all duration-300 ${isChatOpen ? "lg:pr-130" : ""}`}>
                <Outlet />
                {/* Spacer agar konten tidak tertutup tombol chat melayang: tombol setinggi 56px di bottom-24 (≤720px) dan bottom-6 (≥721px) */}
                <div aria-hidden="true" className="h-40 min-[721px]:h-24" />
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
