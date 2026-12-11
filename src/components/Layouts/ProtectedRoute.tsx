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
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export default function ProtectedRoute() {
    const { isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return (
            <div role="status" aria-label="Memuat halaman" className="flex min-h-screen items-center justify-center">
                <LoaderCircle className="h-8 w-8 motion-safe:animate-spin text-primary" aria-hidden="true" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <Outlet />;
}
