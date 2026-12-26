/**
 * Layout route pelindung untuk rute yang butuh login.
 *
 * Pola library-mode React Router 7: komponen layout yang me-render
 * `<Outlet />` kalau sudah login, atau `<Navigate>` ke `/login` kalau
 * belum (middleware/loader hanya ada di framework-mode, jadi tidak
 * dipakai di sini). Lokasi asal disimpan di `state.from` supaya
 * setelah login pengguna kembali ke halaman yang dituju.
 * Sumber: Context7 `/remix-run/react-router` v7.18.4, docs `useNavigate`
 * (state tersedia lewat `useLocation().state`) dan `redirect in loader`.
 */
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useDisplaySettings } from "../../hooks/useDisplaySettings";
import EmptyState from "../Molecules/EmptyState";

export default function ProtectedRoute() {
    const { isAuthenticated, isLoading, bootError, retryBoot } = useAuth();
    const location = useLocation();
    const { t } = useDisplaySettings();

    if (isLoading) {
        return (
            <div role="status" aria-label={t("common.loadingPage")} className="flex min-h-screen items-center justify-center">
                <LoaderCircle className="h-8 w-8 motion-safe:animate-spin text-primary" aria-hidden="true" />
            </div>
        );
    }

    if (bootError !== null) {
        return (
            <div className="flex min-h-screen items-center justify-center px-4">
                <div className="w-full max-w-md">
                    <EmptyState
                        icon={<TriangleAlert className="h-6 w-6" aria-hidden="true" />}
                        tone="muted"
                        title={t("auth.sessionRestoreFailed")}
                        subtitle={bootError}
                        action={{ label: t("common.tryAgainLower"), onClick: retryBoot, variant: "primary" }}
                    />
                    <p className="mt-3 text-center text-xs text-gray-500">
                        {t("auth.stillProblem")}{" "}
                        <Link to="/login" className="font-medium text-primary hover:underline">
                            {t("auth.signInAgain")}
                        </Link>
                    </p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <Outlet />;
}
