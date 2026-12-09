import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { BACKEND_URL } from "../components/api";

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);

    async function handleLogin() {
        setErrors([]);
        setLoading(true);

        try {
            const res = await fetch(`${BACKEND_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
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
            <h2 className="text-[50px] font-bold text-(color:--dark)">Login</h2>
            
            <form 
                className="flex flex-col gap-8 w-80" 
                onSubmit={(e) => {
                    e.preventDefault(); 
                    handleLogin();
                }}
            >
                <div className="flex flex-col gap-2 items-center">
                    <label htmlFor="email" className="text-[36px] font-semibold text-(color:--dark)">Email</label>
                    <input
                        className="input"
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className="flex flex-col gap-2 items-center">
                    <label htmlFor="password" className="text-[36px] font-semibold text-(color:--dark)">Password</label>
                    <input
                        className="input"
                        id="password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <button type="submit" className="btn btn-accent self-center font-bold text-[30px] w-45 h-20" disabled={loading || !email || !password}>
                    { loading ? "Logging in..." : "Login" }
                </button>

                {errors.length > 0 && errors.map((error, i) => (
                    <p key={i} role="alert" className="text-center text-(color:--error)">{error}</p>
                ))}
            </form>
            <p className="font-medium text-[20px] text-(color:--contrast)">
                <Link to="/register">Don't have an account? Register</Link>
            </p>
        </section>
    );
}