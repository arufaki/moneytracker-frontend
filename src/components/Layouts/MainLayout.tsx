import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../Organisms/Sidebar";
import ChatSidebar from "../Organisms/ChatSidebar";
import ChatBubbleButton from "../Molecules/ChatBubbleButton";

const MainLayout = () => {
    const [isChatOpen, setIsChatOpen] = useState(false);

    return (
        <div className="relative flex h-screen w-screen flex-row bg-base-bg overflow-hidden">
            {/* Left Sidebar */}
            <Sidebar />

            {/* Main Content Area */}
            <main className={`flex-1 p-8 overflow-y-auto transition-all duration-300 ${isChatOpen ? "pr-6 sm:pr-8 xl:pr-[380px]" : ""}`}>
                <Outlet />
            </main>

            {/* Right AI Chat Sidebar */}
            <ChatSidebar isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

            {/* Floating Chat Open Button (Only visible when chat is closed) */}
            {!isChatOpen && <ChatBubbleButton onClick={() => setIsChatOpen(true)} />}
        </div>
    );
};

export default MainLayout;
