import { Link, Outlet } from "react-router";
import { useEffect, useState } from "react";

export default function AppLayout() {
    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        setToken(localStorage.getItem("token"));
    }, []);

    return (
        <div className="min-h-screen flex flex-col bg-(color:--background) p-8">
            <nav className="w-full h-10 flex items-center justify-between text-sm text-(color:--lightcontrast)">
                <Link to="/" className="text-lg font-semibold text-(color:--lightcontrast) hover:opacity-80">
                    Main Page
                </Link>
                <div className="flex items-center gap-4">
                    { token ? (
                        <button
                            className="text-lg text-(color:--lightcontrast) hover:opacity-80"
                            onClick={() => {
                                localStorage.removeItem("token");
                                window.location.reload();
                            }}
                        >
                            Sign out
                        </button>
                    ) : (
                        <>
                            <Link to ="/login" className="text-lg text-(color:--lightcontrast) hover:opacity-80">Login</Link>
                            <Link to="/register" className="text-lg text-(color:--lightcontrast) hover:opacity-80">Register</Link>
                        </>
                    )}
                </div>
            </nav>
            <h1 className="text-[70px] text-(color:--color) font-bold text-center">
                Workout Timer
            </h1>
             <main className="flex-1 flex flex-col items-center justify-center pb-36">
                <Outlet />
            </main>
        </div>
    );
}