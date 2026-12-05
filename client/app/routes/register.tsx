import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { BACKEND_URL } from "../components/api";

export default function Register() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);

    async function handleRegister() {
        setErrors([]);
        setLoading(true);

        try {
            const res = await fetch(`${BACKEND_URL}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, username: username || undefined }),
            });

            const data = await res.json();

            if (!res.ok) {
                setErrors(data.errors ?? ["Something went wrong"]);
                return;
            }

            localStorage.setItem("token", data.token);
            navigate("/history");            
        } catch {
            setErrors(["Could not connect to server"]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="flex flex-col items-center gap-12">
            <h2 className="text-4xl font-semibold text-(color:--muted)">Register</h2>
            
            <form 
                className="flex flex-col gap-4 w-80" 
                onSubmit={(e) => {
                    e.preventDefault(); 
                    handleRegister();
                }}
            >
                <div className="flex flex-col gap-1">
                    <label htmlFor="email" className="text-(color:--muted)">Email</label>
                    <input
                        className="field"
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className="flex flex-col gap-1">
                    <label htmlFor="password" className="text-(color:--muted)">Password</label>
                    <input
                        className="field"
                        id="password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                <div className="flex flex-col gap-1">
                    <label htmlFor="username" className="text-(color:--muted)">Username <span className="text-sm opacity-60">(optional)</span></label>
                    <input
                        className="field"
                        id="username"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                </div>

                <button type="submit" className="btn btn-lg btn-accent self-center w-30" disabled={loading || !email || !password}>
                    { loading ? "Registering..." : "Register" }
                </button>

                {errors.length > 0 && errors.map((error, i) => (
                    <p key={i} role="alert" className="text-center text-(color:--muted)">{error}</p>
                ))}
            </form>
            <p className="text-(color:--muted) text-sm">
                Already have an account? <Link to="/login" className="text-(color:--text)">Sign in</Link>
            </p>
        </section>
    );
}