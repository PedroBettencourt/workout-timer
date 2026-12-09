import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { formatDate, TYPES } from "../components/utils";
import { type WorkoutType } from "../../../shared/utils";
import { BACKEND_URL } from "../components/api";

export default function Done() {
    const navigate = useNavigate();
    const initialReps = useLocation().state as number | null ?? 0;

    const [reps, setReps] = useState(initialReps);
    const [now] = useState(() => new Date());
    const [type, setType] = useState<WorkoutType>("other");

    const [loadingSave, setLoadingSave] = useState(false); // For future backend
    const [errorSave, setErrorSave] = useState<string[]>([]);
    
    // Sends user back to main page if there are no reps
    if (!initialReps) return <Navigate to="/" replace />;

    function handleRepsChange(e: React.ChangeEvent<HTMLInputElement>) {
        const raw = e.target.value;
        const value = Math.max(Math.floor(Number(raw)) || 0, 0);
        setReps(value);
    }

    async function handleSave() {
        // istanbul ignore next
        if (reps < 1) return;
        setErrorSave([]);

        const token = localStorage.getItem("token");
        if (token) {
            setLoadingSave(true);
            try {
                const res = await fetch(`${BACKEND_URL}/sets`, {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json", 
                        "Authorization": `Bearer ${token}` 
                    },
                    body: JSON.stringify({ reps, date: now.toISOString(), type }),
                });
                const body = await res.json();

                if(!res.ok) {
                    setErrorSave(body.errors ?? ["Something went wrong"]);
                    return;
                }
            } catch {
                setErrorSave(["Could not connect to server"]);
                return;
            } finally {
                setLoadingSave(false);
            }

        } else {
            const entry = { id: crypto.randomUUID(), date: now.toISOString(), reps: reps, type: type }
            const saved = JSON.parse(localStorage.getItem("workout-sets") ?? "[]");
            const sortedData = [entry, ...saved]
                .sort((a, b) => b.date.localeCompare(a.date));

            localStorage.setItem("workout-sets", JSON.stringify(sortedData));
        }

        navigate("/history", { replace: true });
    }

    function handleCancel() {
        navigate("/", { replace: true });
    }

    return (
        <section className="flex flex-col items-center gap-16">
            <h2 className="text-[50px] font-bold text-(color:--dark)">You're done!</h2>
            
            <form 
                className="flex flex-col items-center gap-16" 
                onSubmit={(e) => {
                    e.preventDefault(); 
                    handleSave();
                }}
            >
                <div className="flex flex-col gap-2 items-center">
                    <label htmlFor="reps" className="text-[36px] font-semibold text-(color:--dark)">Your final Reps:</label>
                    <div className="field">
                        <input
                            className="field-input"
                            id="reps"
                            type="number"
                            min={1}
                            step={1}
                            autoComplete="off"
                            value={reps || ""}
                            placeholder="100"
                            onChange={handleRepsChange}
                        />
                        <div className="flex flex-col w-[50px]">
                            <button
                                type="button"
                                className="field-btn"
                                data-testId="plus"
                                onClick={() => setReps(prev => prev + 1)}
                            >
                                <span className="inline-block rotate-180 translate-y-1">v</span>
                            </button>
                            <button
                                type="button"
                                className="field-btn"
                                data-testId="minus"
                                onClick={() => {
                                    if (reps >= 1) setReps(prev => prev - 1)
                                }}
                            >
                                <span className="inline-block -translate-y-1">v</span>
                            </button>
                        </div>
                    </div>
                    <p className="text-[36px] font-semibold">Is this correct?</p>
                </div>
                <div className="flex flex-col gap-2 items-center">
                    <span id="type-label" className="text-[36px] font-semibold text-(color:--dark)">Type of Workout</span>
                    <div className="flex gap-8">
                        {TYPES.map(item => (
                        <label
                            key={item.value}
                            className="relative inline-flex h-[46px] cursor-pointer items-center font-medium text-[36px] text-(color:--dark) pl-[41px]
                                before:absolute before:left-[9px] before:top-[10px] before:size-[26px] before:rounded-[50px] before:border-4 before:border-(color:--contrast) before:bg-(color:--background) before:content-['']
                                has-checked:before:bg-(color:--contrast)"
                        >
                            <input
                                type="radio"
                                name="type"
                                value={item.value}
                                checked={type === item.value}
                                onChange={() => setType(item.value)}
                                className="sr-only"
                            />
                            {item.label}
                        </label>
                        ))}
                    </div>
                </div>
                
                <div className="flex flex gap-6">
                    <button
                        type="submit"
                        className="btn btn-accent w-[170px] h-[50px] text-[36px] font-medium"
                        disabled= {loadingSave || reps < 1}
                    >
                        {loadingSave ? "Saving..." : "Save"}
                    </button>
                    <button
                        type="button"
                        className="btn btn-muted w-[170px] h-[50px] text-[36px] font-medium"
                        onClick={handleCancel}
                        >
                        Cancel
                    </button>
                    {errorSave.length > 0 && errorSave.map((error, i) => (
                        <p key={i} role="alert" className="text-center text-(color:--error)">{error}</p>
                    ))}
                </div>
            </form>
        </section>
    );
}