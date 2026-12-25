import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useEscapeKey } from "../../../hooks/useEscapeKey";
import { useClickOutside } from "../../../hooks/useClickOutside";

interface FilterMenuProps {
    options: string[];
    value: string;
    onChange: (value: string) => void;
    /** Accessible label for the toggle button. */
    label: string;
    /** Content rendered inside the toggle button, before the chevron. */
    buttonLabel: ReactNode;
    buttonClassName?: string;
}

/** Lebar panel seperti sebelumnya (w-48), dibatasi viewport saat sempit. */
const PANEL_WIDTH = 192;
/** Jarak minimum panel dari tepi viewport. */
const VIEWPORT_MARGIN = 16;
/** Jarak panel dari tombol. */
const PANEL_GAP = 8;
/** Tinggi maks panel; sisanya di-scroll di dalam panel. */
const PANEL_MAX_HEIGHT = 320;
/** Tinggi satu opsi (min-h-11), untuk memperkirakan tinggi panel. */
const OPTION_HEIGHT = 44;

interface PanelPosition {
    left: number;
    top: number;
    width: number;
    maxHeight: number;
    openAbove: boolean;
}

/**
 * Menu pilihan satu nilai (pola menu + menuitemradio).
 *
 * Panel diposisikan `fixed` dari rect tombol dan di-clamp ke dalam
 * viewport: lebar maks `calc(100vw - 32px)`, tinggi maks dengan
 * scroll internal, dan membuka ke atas bila ruang di bawah tidak
 * cukup. Panel absolute yang menempel ke tepi tombol bisa keluar
 * layar saat tombolnya di sisi berlawanan (mis. picker bulan di
 * kiri pada mobile), jadi posisinya selalu dihitung, bukan ditebak
 * dari kelas left/right. Posisi dihitung ulang saat scroll/resize
 * supaya panel tetap menempel ke tombol dan di dalam viewport.
 *
 * Keyboard: ArrowDown/ArrowUp membuka menu, panah/Home/End berpindah
 * opsi, Escape dan Tab menutup, fokus kembali ke tombol setelah
 * memilih atau menutup dengan keyboard. Opsi terpilih ter-scroll
 * terlihat dan terfokus saat menu dibuka.
 */
const FilterMenu = ({ options, value, onChange, label, buttonLabel, buttonClassName }: FilterMenuProps) => {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState<PanelPosition | null>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
    /** Indeks opsi yang difokuskan saat menu baru dibuka, sekali saja. */
    const pendingFocusIndexRef = useRef<number | null>(null);
    const menuId = useId();

    const selectedIndex = options.indexOf(value);

    const computePosition = useCallback(() => {
        const button = buttonRef.current;
        if (button === null) return;
        const rect = button.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const width = Math.min(PANEL_WIDTH, viewportWidth - VIEWPORT_MARGIN * 2);
        // Tepi kanan panel sejajar tepi kanan tombol (tampilan lama),
        // lalu di-clamp supaya tidak keluar kiri/kanan viewport.
        const left = Math.min(
            Math.max(rect.right - width, VIEWPORT_MARGIN),
            viewportWidth - VIEWPORT_MARGIN - width,
        );
        const spaceBelow = viewportHeight - rect.bottom - PANEL_GAP - VIEWPORT_MARGIN;
        const spaceAbove = rect.top - PANEL_GAP - VIEWPORT_MARGIN;
        const contentHeight = options.length * OPTION_HEIGHT + 8;
        const openAbove =
            spaceBelow < Math.min(PANEL_MAX_HEIGHT, contentHeight) && spaceAbove > spaceBelow;
        const maxHeight = Math.max(
            OPTION_HEIGHT,
            Math.min(PANEL_MAX_HEIGHT, openAbove ? spaceAbove : spaceBelow),
        );
        const panelHeight = Math.min(maxHeight, contentHeight);
        const unclampedTop = openAbove
            ? rect.top - PANEL_GAP - panelHeight
            : rect.bottom + PANEL_GAP;
        const top = Math.min(
            Math.max(unclampedTop, VIEWPORT_MARGIN),
            Math.max(VIEWPORT_MARGIN, viewportHeight - VIEWPORT_MARGIN - panelHeight),
        );
        setPosition((previous) =>
            previous !== null &&
            previous.left === left &&
            previous.top === top &&
            previous.width === width &&
            previous.maxHeight === maxHeight &&
            previous.openAbove === openAbove
                ? previous
                : { left, top, width, maxHeight, openAbove },
        );
    }, [options.length]);

    const closeMenu = useCallback((restoreFocus: boolean) => {
        setOpen(false);
        pendingFocusIndexRef.current = null;
        if (restoreFocus) buttonRef.current?.focus();
    }, []);

    const openMenu = useCallback(
        (focusIndex: number) => {
            pendingFocusIndexRef.current = focusIndex;
            // Hitung sebelum render panel supaya tidak ada frame
            // panel tampil di posisi lama/di luar layar.
            computePosition();
            setOpen(true);
        },
        [computePosition],
    );

    useEscapeKey(() => closeMenu(true), open);
    // Tap/klik di luar menutup tanpa mencuri fokus dari tujuan tap.
    useClickOutside(rootRef, () => closeMenu(false), open);

    // Panel mengikuti tombol saat halaman di-scroll atau viewport
    // berubah ukuran. Scroll di dalam panel sendiri diabaikan.
    useLayoutEffect(() => {
        if (!open) return;
        computePosition();
        const onScroll = (event: Event) => {
            if (panelRef.current?.contains(event.target as Node)) return;
            computePosition();
        };
        window.addEventListener("resize", computePosition);
        window.addEventListener("scroll", onScroll, true);
        return () => {
            window.removeEventListener("resize", computePosition);
            window.removeEventListener("scroll", onScroll, true);
        };
    }, [open, computePosition]);

    // Saat menu baru dibuka: scroll opsi tujuan (terpilih) terlihat
    // di dalam panel, lalu fokuskan tanpa menggeser halaman.
    useEffect(() => {
        if (!open || position === null || pendingFocusIndexRef.current === null) return;
        const index = pendingFocusIndexRef.current;
        pendingFocusIndexRef.current = null;
        const panel = panelRef.current;
        const option = optionRefs.current[index];
        if (panel === null || option === undefined || option === null) return;
        panel.scrollTop = Math.max(
            0,
            option.offsetTop - (panel.clientHeight - option.offsetHeight) / 2,
        );
        option.focus({ preventScroll: true });
    }, [open, position]);

    const handleButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (open) return;
        if (event.key === "ArrowDown") {
            event.preventDefault();
            openMenu(selectedIndex >= 0 ? selectedIndex : 0);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            openMenu(selectedIndex >= 0 ? selectedIndex : options.length - 1);
        }
    };

    const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const currentIndex = optionRefs.current.indexOf(
            document.activeElement as HTMLButtonElement,
        );
        const focusOption = (index: number) => {
            const wrapped = (index + options.length) % options.length;
            optionRefs.current[wrapped]?.focus();
        };
        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                focusOption(currentIndex + 1);
                break;
            case "ArrowUp":
                event.preventDefault();
                focusOption(currentIndex - 1);
                break;
            case "Home":
                event.preventDefault();
                focusOption(0);
                break;
            case "End":
                event.preventDefault();
                focusOption(options.length - 1);
                break;
            case "Tab":
                // Panel akan hilang; kembalikan fokus ke tombol supaya
                // tidak jatuh ke body, Tab berikutnya lanjut normal.
                event.preventDefault();
                closeMenu(true);
                break;
            default:
                break;
        }
    };

    return (
        <div ref={rootRef} className="relative">
            <button
                ref={buttonRef}
                type="button"
                aria-label={`${label}: ${value}`}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={open ? menuId : undefined}
                onClick={() =>
                    open
                        ? closeMenu(true)
                        : openMenu(selectedIndex >= 0 ? selectedIndex : 0)
                }
                onKeyDown={handleButtonKeyDown}
                className={
                    buttonClassName ??
                    "flex min-h-11 items-center gap-1.5 rounded-full border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 cursor-pointer"
                }
            >
                {buttonLabel}
                <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>

            {open && position !== null && (
                <div
                    ref={panelRef}
                    id={menuId}
                    role="menu"
                    aria-label={label}
                    onKeyDown={handlePanelKeyDown}
                    style={{
                        left: position.left,
                        top: position.top,
                        width: position.width,
                        maxHeight: position.maxHeight,
                        transformOrigin: position.openAbove ? "bottom right" : "top right",
                    }}
                    className="fixed z-50 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white py-1 shadow-lg motion-safe:animate-menu-in"
                >
                    {options.map((option, index) => (
                        <button
                            key={option}
                            ref={(element) => {
                                optionRefs.current[index] = element;
                            }}
                            type="button"
                            role="menuitemradio"
                            aria-checked={option === value}
                            onClick={() => {
                                onChange(option);
                                closeMenu(true);
                            }}
                            className={`flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:text-sm ${
                                option === value ? "bg-primary/5 text-primary" : "text-gray-700 hover:bg-gray-50"
                            }`}
                        >
                            <span>{option}</span>
                            {option === value && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FilterMenu;
