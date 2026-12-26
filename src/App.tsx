import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import MainLayout from "./components/Layouts/MainLayout";
import ProtectedRoute from "./components/Layouts/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { DisplaySettingsProvider } from "./context/DisplaySettingsContext";
import { useDisplaySettings } from "./hooks/useDisplaySettings";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Wallets = lazy(() => import("./pages/Wallets"));
const Categories = lazy(() => import("./pages/Categories"));
const History = lazy(() => import("./pages/History"));
const Settings = lazy(() => import("./pages/Settings"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const AuthCallback = lazy(() => import("./pages/AuthCallback"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));

const PageLoader = () => {
    const { t } = useDisplaySettings();
    return (
        <div role="status" aria-label={t("common.loadingPage")} className="flex min-h-[50vh] items-center justify-center">
            <LoaderCircle className="h-8 w-8 motion-safe:animate-spin text-primary" aria-hidden="true" />
        </div>
    );
};

export default function App() {
    return (
        <Router>
            <AuthProvider>
              <DisplaySettingsProvider>
                <Suspense fallback={<PageLoader />}>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/auth-callback" element={<AuthCallback />} />
                        <Route path="/verify" element={<VerifyEmail />} />
                        <Route element={<ProtectedRoute />}>
                            <Route element={<MainLayout />}>
                                <Route path="/" element={<Dashboard />} />
                                <Route path="/wallets" element={<Wallets />} />
                                <Route path="/categories" element={<Categories />} />
                                <Route path="/history" element={<History />} />
                                <Route path="/settings" element={<Settings />} />
                            </Route>
                        </Route>
                    </Routes>
                </Suspense>
              </DisplaySettingsProvider>
            </AuthProvider>
        </Router>
    );
}
