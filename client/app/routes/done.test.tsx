import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router";
import Done from "./done";

function Timers() {
    return <p>Timers</p>;
}

function History() {
    return <p>History</p>;
}

function setup(reps: number|null = 10) {
    render(
        <MemoryRouter initialEntries={[{ pathname: "/done", state: reps }]}>
            <Routes>
                <Route path="/" element={<Timers />} />
                <Route path="done" element={<Done />} />
                <Route path="/history" element={<History />} />
            </Routes>
        </MemoryRouter>
    );
};

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

describe("Done", () => {

    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it("renders with reps", () => {
        setup();
        expect(screen.getByText("Workout done!")).toBeInTheDocument();
        expect(screen.getByText("10")).toBeInTheDocument();
    });

    it("redirects to initial page if there are no reps", () => {
        setup(0);
        expect(screen.queryByText("Workout done!")).not.toBeInTheDocument();
        expect(screen.getByText("Timers")).toBeInTheDocument();
    });

    it("redirects to inital page when reps are null", () => {
        setup(null);
        expect(screen.getByText("Timers")).toBeInTheDocument();
    });

    it("saves entry and redirects to history", () => {
        setup();

        fireEvent.click(screen.getByRole("button", { name: "Save" }));
        expect(screen.getByText("History")).toBeInTheDocument();

        const saved = JSON.parse(localStorage.getItem("workout-sets")!);
        expect(saved).toHaveLength(1);
        expect(saved[0]).toMatchObject({ reps: 10, type: "none" });
    });

    it("pressing Enter saves entry successfuly", () => {
        setup();
        fireEvent.submit(screen.getByLabelText(/reps/i).closest("form")!);

        expect(screen.getByText("History")).toBeInTheDocument();
    });

    it("saves to backend when token exists", async () => {
        localStorage.setItem("token", "test-token");
        mockFetch.mockResolvedValue({ ok: true, json: async () => ({}) });
        
        setup();
        fireEvent.submit(screen.getByLabelText(/reps/i).closest("form")!);

        await waitFor(() => {
            expect(screen.getByText("History")).toBeInTheDocument();
        });
    })

    it("saving is disabled when reps are removed", () => {
        setup();

        fireEvent.change(screen.getByLabelText(/reps/i), { target: { value: "" } });
        expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    });

    it("changing type saves it correctly", () => {
        setup();

        fireEvent.click(screen.getByRole("radio", { name: "6-Count" }));
        fireEvent.click(screen.getByRole("button", { name: "Save" }));
        const saved = JSON.parse(localStorage.getItem("workout-sets")!);
        expect(saved[0].type).toBe("sixcount");
    });

    it("retry button redirects to initial page", () => {
        setup();

        fireEvent.click(screen.getByRole("button", { name: "Retry" }));
        expect(screen.getByText("Timers")).toBeInTheDocument();
    });

    it("shows rep instead of reps when count is 1", () => {
        setup(1);

        const reps = screen.getByRole("paragraph");
        expect(reps).toHaveTextContent(/1 rep\b/i);
    });

    it("saved entries are sorted first", () => {
        const older = [
            { id: "1", date: "2026-01-01T00:00:00.000Z", reps: 2 },
            { id: "2", date: "2026-10-10T00:00:00.000Z", reps: 4 },
        ];
        localStorage.setItem("workout-sets", JSON.stringify(older));

        setup();
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        const saved = JSON.parse(localStorage.getItem("workout-sets")!);
        expect(saved[0].reps).toBe(10);
        expect(saved[1].reps).toBe(4);
        expect(saved[2].reps).toBe(2);
    });

    it("shows error when backend save fails", async () =>  {
        localStorage.setItem("token", "test-token");
        mockFetch.mockResolvedValue({
            ok: false,
            json: async () => ({ errors: ["Something went wrong"] }),
        });

        setup();
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() => {
            expect(screen.getByRole("alert")).toBeInTheDocument();
            expect(screen.getByText("Something went wrong")).toBeInTheDocument();
        });
    });

    it("shows error when backend is unreachable", async () => {
        localStorage.setItem("token", "test-token");
        mockFetch.mockRejectedValue(new Error("Network error"));

        setup();
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() => {
            expect(screen.getByRole("alert")).toBeInTheDocument();
            expect(screen.getByText("Could not connect to server")).toBeInTheDocument();
        });
    });
});