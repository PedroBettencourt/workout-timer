import { useEffect, useState } from "react"
import { dateFromISO, dateToISO, formatDate, TYPES, TYPE_LABELS } from "../components/utils";
import { MAX_REPS, type WorkoutSetProps, type WorkoutType } from "../../../shared/utils";
import Graph from "../components/graph";

const PAGE_SIZE = 5;

export default function History() {
    const [data, setData] = useState<WorkoutSetProps[]>([]);
    const [loadingData, setLoadingData] = useState(true);
    const [errorData, setErrorData] = useState(false);
    const [editingIds, setEditingIds] = useState<Set<string>>(new Set());
    const [page, setPage] = useState(1); // table page

    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem("workout-sets") ?? "[]");
            setData(saved);
        } catch {
            setErrorData(true);
        } finally {
            setLoadingData(false);
        }
    }, []);

    const totalPages = Math.ceil(data.length / PAGE_SIZE);
    const pageContent = data.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    function startEdit(id: string) {
        setEditingIds(prev => new Set(prev).add(id));
    };

    function finishEdit(id: string) {
        setEditingIds(prev => {
            const next = new Set(prev);
            next.delete(id);
            return next;
        })
    };

    function handleDelete(id: string) {
        if (!window.confirm("Delete this workout?")) return;

        const editedData = data.filter(item => item.id !== id);
        setData(editedData);
        localStorage.setItem("workout-sets", JSON.stringify(editedData));
        finishEdit(id);

        // Avoid empty table page
        const newTotalPages = Math.ceil(editedData.length / PAGE_SIZE);
        if (page > newTotalPages) setPage(Math.max(1, newTotalPages));
    }

    function handleSave(id: string, reps: number, date: string, type: WorkoutType) {
        const editedData = data
            .map(item => item.id === id ? { ...item, reps, date, type } : item)
            .sort((a, b) => b.date.localeCompare(a.date));

        setData(editedData);
        localStorage.setItem("workout-sets", JSON.stringify(editedData));
        finishEdit(id);
    };

    return (
        <section className="flex flex-col justify-center items-center gap-6">
            {loadingData && <p>Loading...</p>}
            {errorData && <p>Error. Try again</p>}
            
            <h2 className="text-4xl font-semibold text-(color:--muted)">History</h2>

            {!loadingData && !errorData && data.length === 0 && (
                <p className="text-(color:--muted)">No workouts saved yet</p>
            )}
            
            {data.length > 0 && (
                <>
                    {/* table */}
                    <h3 className="text-2xl font-semibold text-(color:--muted)">Table</h3>
                    <section className="grid min-h-[17rem] content-start grid-cols-[5rem_15rem_8rem_12rem] items-center gap-2">
                        <div className="col-span-4 grid grid-cols-subgrid text-sm font-semibold text-(color:--muted)">                    
                            <span className="text-center">Reps</span>
                            <span className="px-3">Date</span>
                            <span className="text-center">Type</span>
                            <span />
                        </div>
                        {pageContent.map(item => (
                            (editingIds.has(item.id) ?
                                <EditRow 
                                    key={item.id} 
                                    item={item} 
                                    onCancel={() => finishEdit(item.id)}
                                    onSave={(reps: number, date: string, type: WorkoutType) => handleSave(item.id, reps, date, type)}
                                />
                            :
                                <div className="col-span-4 grid grid-cols-subgrid items-center" key={item.id}>
                                    <span className="text-center">{item.reps}</span>
                                    <span className="px-3 text-(color:--muted)">{formatDate(new Date(item.date))}</span>
                                    <span className="text-center text-(color:--muted)">{TYPE_LABELS[item.type ?? "none"]}</span>
                                    <div className="flex justify-end gap-2">
                                        <button
                                            className="btn btn-sm btn-muted"
                                            onClick={() => startEdit(item.id)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="btn btn-sm btn-muted text-red-400"
                                            onClick={() => handleDelete(item.id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            )
                        ))}
                    </section>
                        {totalPages > 1 && (
                            <nav className="flex items-center gap-4" aria-label="Pagination">
                                <button 
                                    className="btn btn-sm btn-muted"
                                    onClick={() => setPage((prev) => prev - 1)}
                                    disabled={page === 1}
                                >
                                    Previous
                                </button>
                                <span className="text-(color:--muted) tabular-nums">{page} / {totalPages}</span>
                                <button 
                                    className="btn btn-sm btn-muted"
                                    onClick={() => setPage((prev) => prev + 1)}
                                    disabled={page === totalPages}
                                >
                                    Next
                                </button>
                            </nav>
                        )}
                    <h3 className="text-2xl font-semibold text-(color:--muted)">Graph</h3>
                    <Graph data={data}/>
                </>
            )}
        </section>
    )
}

function EditRow({ 
    item, 
    onCancel, 
    onSave,
} : { 
    item: WorkoutSetProps; 
    onCancel: () => void;
    onSave: (reps: number, date: string, type: WorkoutType) => void;
}) {
    const [reps, setReps] = useState(item.reps);
    const [date, setDate] = useState(dateFromISO(item.date));
    const [type, setType] = useState<WorkoutType>(item.type ?? "none");

    function handleRepsChange(e: React.ChangeEvent<HTMLInputElement>) {
        const raw = e.target.value;
        const value = Math.max(Math.floor(Number(raw)) || 0, 0);
        setReps(Math.min(value, MAX_REPS));
    }

    function handleDateChange(e: React.ChangeEvent<HTMLInputElement>) {
        setDate(e.target.value);
    }

    function handleTypeChange(e: React.ChangeEvent<HTMLSelectElement>) {
        setType(e.target.value as WorkoutType);
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (reps < 1 || !date) return; 
        onSave(reps, dateToISO(date), type);
    }

    return(
        <form 
            className="col-span-4 grid grid-cols-subgrid items-center"  
            onSubmit={handleSubmit}
        >
            <input
                className="field text-center font-bold"
                type="number"
                min={1}
                max={MAX_REPS}
                step={1}
                autoComplete="off"
                value={reps || ""}
                placeholder={String(item.reps)}
                onChange={handleRepsChange}
            />
            <input 
                className="field"
                type="datetime-local"
                value={date} 
                onChange={handleDateChange} 
            />
            <select className="field" value={type} onChange={handleTypeChange}>
                {TYPES.map((i) => (
                    <option key={i.value} value={i.value}>{i.label}</option>
                ))}
            </select>
            <div className="flex justify-end gap-2">
                <button
                    type="submit"
                    className="btn btn-sm btn-accent"
                >
                    Save
                </button>
                <button
                    type="button"
                    className="btn btn-sm btn-muted"
                    onClick={onCancel}
                >
                    Cancel
                </button>
            </div>
        </form>
    )
}