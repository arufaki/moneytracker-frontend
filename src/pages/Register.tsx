import LoginHero from "../components/Organisms/LoginHero";
import RegisterForm from "../components/Organisms/RegisterForm";

export default function Register() {
    return (
        <div className="min-h-screen flex flex-col lg:flex-row">
            <div className="hidden lg:flex lg:flex-1">
                <LoginHero />
            </div>
            <RegisterForm />
        </div>
    );
}
