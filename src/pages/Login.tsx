import LoginHero from "../components/Organisms/LoginHero";
import LoginForm from "../components/Organisms/LoginForm";

export default function Login() {
    return (
        <div className="min-h-screen flex flex-col lg:flex-row bg-white">
            <div className="hidden lg:flex lg:flex-1">
                <LoginHero />
            </div>
            <LoginForm />
        </div>
    );
}
