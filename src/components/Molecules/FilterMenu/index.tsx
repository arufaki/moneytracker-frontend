import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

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

const FilterMenu = ({ options, value, onChange, label, buttonLabel, buttonClassName }: FilterMenuProps) => {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [open ]);

    useEffect(() => {
        if (!open) return;
        const onPointerDown = (e: PointerEvent) => {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("pointerdown", onPointerDown);
        return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [open ]);

    return (
        <div ref={rootRef} className="relative">
            <button
                type="button"
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen((prev) => !prev)}
                className={
                    buttonClassName ??
                    "flex min-h-11 items-center gap-1.5 rounded-full border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 cursor-pointer"
                }
            >
                {buttonLabel}
                <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
                >
                    {options.map((option) => (
                        <button
                            key={option}
                            type="button"
                            role="menuitemradio"
                            aria-checked={option === value}
                            onClick={() => {
                                onChange(option);
                                setOpen(false);
                            }}
                            className={`flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer sm:text-sm ${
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
