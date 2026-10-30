import LoginHero from "../components/Organisms/LoginHero";
import LoginForm from "../components/Organisms/LoginForm";

export default function Login() {
    return (
        <div className="min-h-screen flex flex-col md:flex-row overflow-x-hidden">
            <LoginHero />
            <LoginForm />
        </div>
    );
}
