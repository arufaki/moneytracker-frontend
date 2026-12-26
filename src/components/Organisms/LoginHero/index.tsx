import logoSvg from "../../../assets/icons/logo.svg";
import heroBanner from "../../../assets/icons/hero-banner.png";
import { useDisplaySettings } from "../../../hooks/useDisplaySettings";

export default function LoginHero() {
    const { t } = useDisplaySettings();
    return (
        <div className="flex flex-col justify-center items-center flex-1">
            <div className="space-y-8">
                {/* Brand header */}
                <div className="flex gap-3 pb-4">
                    <img src={logoSvg} alt="Money Tracker AI Logo" className="w-9 h-9 object-contain" />
                    <span className="text-xl font-bold tracking-tight text-slate-900 font-heading">Money Tracker AI</span>
                </div>

                {/* Headline section */}
                <div className="space-y-4">
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-[1.15] font-plus-jakarta">
                        {t("auth.heroTitle1")} <br />
                        {t("auth.heroTitle2")} <span className="text-primary font-bold">{t("auth.heroTitle3")}</span>
                    </h1>

                    <p className="text-sm sm:text-base text-slate-500 max-w-md leading-relaxed">{t("settings.aboutText")}</p>
                </div>

                {/* Hero Graphic / Banner */}
                <div className="w-full max-w-3xl pt-2">
                    <img src={heroBanner} alt={t("auth.heroAlt")} className="aspect-[1474/793] w-full h-auto drop-shadow-sm select-none" />
                </div>
            </div>
        </div>
    );
}
