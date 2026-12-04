import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Logo from "@/assets/logo.png"
import Footer from "@/components/ui/Footer";
import { useAuth } from "@/hooks/useAuth";

export default function Login() {
    const { login } = useAuth();
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [remember, setRemember] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)


    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await login({ identifier: email.trim(), password, remember });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }
    return (
        <div className="flex min-h-screen flex-col bg-background">
            <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
                <div className="mb-6 flex flex-col items-center text-center">
                    <img
                        src={Logo}
                        alt="Logo Voloo"
                        className="mb-3 h-12 w-auto object-contain sm:h-16"
                    />
                    <p className="mt-1 text-sm text-secondary">Panneau d'administration</p>
                </div>

                <div className="w-full max-w-md rounded-xl border border-border bg-white p-6 shadow-sm sm:p-8">
                    <h2 className="text-2xl font-bold">Connexion</h2>
                    {/* ERREUR */}
                    {error && (
                        <p className="rounded-lg bg-light px-3 py-2 mt-2 text-sm text-badge">{error}</p>
                    )}

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <Input
                            label="Adresse e-mail"
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="votre.email@voloo.com"
                            autoComplete="email"
                            required
                        />
                        <Input
                            label="Mot de passe"
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="********"
                            autoComplete="current-password"
                            required
                            icon={showPassword ? Eye : EyeOff}
                            onIconClick={() => setShowPassword(!showPassword)}

                        />
                        <div className="flex items-center justify-between text-sm ">
                            <label className="flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={remember}
                                    onChange={(e) => setRemember(e.target.checked)}
                                    className="h-4 w-4 accent-orange"
                                />
                                Se souvenir de moi
                            </label>
                            <Link to="/mot-de-passe-oublie" className="font-medium text-primary hover:underline pointer">
                                Mot de passe oublié ?
                            </Link>
                        </div>
                        <Button
                            type="submit"
                            disabled={loading}
                            variant="primary"
                            children={loading ? "En cours..." : "Connexion"}
                            className="w-full"
                        />

                    </form>
                </div>
            </main>
            {/* FOOTER */}
            <Footer />
        </div>
    )
}