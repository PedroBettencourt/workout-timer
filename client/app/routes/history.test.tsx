import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router";
import History from "./history";
import type { WorkoutSetProps } from "../../../shared/utils";
  
const defaultEntries = [
            { id: "1", date: "2026-01-01T00:00:00.000Z", reps: 1 },
            { id: "2", date: "2026-02-02T00:00:00.000Z", reps: 2, type: "sixcount" },
            { id: "3", date: "2026-03-03T00:00:00.000Z", reps: 3, type: "navyseals" },
        ];

function setup(entries?: WorkoutSetProps[]) {
    localStorage.setItem("workout-sets", JSON.stringify(entries ?? defaultEntries));

    render(
        <MemoryRouter>
            <Routes>
                <Route index element={<History />} />
            </Routes>
        </MemoryRouter>
    );
};

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

const moreEntries: WorkoutSetProps[] = [
    { id: "1", date: "2026-01-01T00:00:00.000Z", reps: 1 },
    { id: "2", date: "2026-02-02T00:00:00.000Z", reps: 2, type: "sixcount" },
    { id: "3", date: "2026-03-03T00:00:00.000Z", reps: 3, type: "navyseals" },
    { id: "4", date: "2026-01-01T00:00:00.000Z", reps: 4 },
    { id: "5", date: "2026-02-02T00:00:00.000Z", reps: 5, type: "other" },
    { id: "6", date: "2026-03-03T00:00:00.000Z", reps: 6, type: "other" },
];

describe("History", () => {

    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    // --- localStorage path
    it("shows no workouts saved if no workouts exist", () => {
        setup([]);

        expect(screen.getByText("History")).toBeInTheDocument();
        expect(screen.getByText("No workouts saved yet")).toBeInTheDocument();
        expect(screen.queryByText("Reps")).not.toBeInTheDocument();
    });

    it("renders table from localStorage", () => {
        setup();

        // Columns
        expect(screen.getByText("Reps")).toBeInTheDocument();
        expect(screen.getByText("Date")).toBeInTheDocument();
        expect(screen.getByText("Type")).toBeInTheDocument();
        
        // Values
        expect(screen.getByText("1")).toBeInTheDocument();
        expect(screen.getByText("01/01/2026, 00:00")).toBeInTheDocument();
        expect(screen.getByText("Other")).toBeInTheDocument();
    });

    it("shows error when reading localStorage fails", () => {
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new Error("storage error");
        });
        
        setup();

        expect(screen.getByText("Error. Try again")).toBeInTheDocument();
        vi.restoreAllMocks();
    })

    // --- with token
    it ("fetches from backend when token exists", async () => {
        localStorage.setItem("token", "test-token");
        mockFetch.mockResolvedValue({ ok: true, json: async () => defaultEntries });

        setup();
        await waitFor(() => {
            expect(screen.getByText("1")).toBeInTheDocument();
        });
    });

    it ("shows error when backend load fails", async () => {
        localStorage.setItem("token", "test-token");
        mockFetch.mockResolvedValue({ ok: false, json: async () => {} });

        setup();
        await waitFor(() => {
            expect(screen.getByText("Error. Try again")).toBeInTheDocument();
        });
    });

    it ("shows error when loading and backend is unreachable", async () => {
        localStorage.setItem("token", "test-token");
        mockFetch.mockRejectedValue(new Error("Network Error"));

        setup();
        await waitFor(() => {
            expect(screen.getByText("Error. Try again")).toBeInTheDocument();
        });
    });

    // --- Edit
    it("clicking edit row shows editing fields", () => {
        setup();

        // Clicks on first edit button
        fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]);

        expect(screen.getByDisplayValue("1")).toBeInTheDocument();
        expect(screen.getByDisplayValue("2026-01-01T00:00")).toBeInTheDocument();
        expect(screen.getByDisplayValue("Other")).toBeInTheDocument();
    });

    it("editing and saving updates the row in localStorage", () => {
        setup();
        fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]);

        fireEvent.change(screen.getByDisplayValue("1"), { target: { value: "10" } });
        fireEvent.change(screen.getByDisplayValue("2026-01-01T00:00"), { target: { value: "2026-01-10T00:00" } });
        fireEvent.change(screen.getByDisplayValue("Other"), { target: { value: "sixcount" } });

        fireEvent.click(screen.getByRole("button", { name: "Save" }));
        expect(screen.getByText("10")).toBeInTheDocument();
        expect(screen.getByText("10/01/2026, 00:00")).toBeInTheDocument();
        expect(screen.getAllByText("6-Count")).toHaveLength(2);

        // Local storage is also updated
        const saved = JSON.parse(localStorage.getItem("workout-sets")!);
        expect(saved[2]).toEqual({
            "id": "1",
            "date": "2026-01-10T00:00:00.000Z",
            "reps": 10,
            "type": "sixcount",
        });
    });

    it("editing and saving updates the row to the backend", async () => {
        localStorage.setItem("token", "test-token");
        mockFetch
            .mockResolvedValueOnce({ ok: true, json: async () => defaultEntries })
            .mockResolvedValueOnce({ ok: true, json: async () => {} });
        
        setup();
        await waitFor(() => fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]));
        fireEvent.change(screen.getByDisplayValue("1"), { target: { value: "10" } });
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() => expect(screen.getByText("10")).toBeInTheDocument());
    });

    it ("shows error when saving to the backend fails", async () => {
        localStorage.setItem("token", "test-token");
        mockFetch
            .mockResolvedValueOnce({ ok: true, json: async () => defaultEntries })
            .mockResolvedValueOnce({ ok: false, json: async () => ({ errors: ["Error saving"] }) });

        setup();
        await waitFor(() => fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]));
        fireEvent.change(screen.getByDisplayValue("1"), { target: { value: "10" } });
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() => expect(screen.getByText("Error saving")).toBeInTheDocument());
    });

    it ("shows error when editing and backend is unreachable", async () => {
        localStorage.setItem("token", "test-token");
        mockFetch
            .mockResolvedValueOnce({ ok: true, json: async () => defaultEntries })
            .mockRejectedValue(new Error("Network Error"));

        setup();
        await waitFor(() => fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]));
        fireEvent.change(screen.getByDisplayValue("1"), { target: { value: "10" } });
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() => expect(screen.getByText("Could not connect to server")).toBeInTheDocument());
    });

    it("cancel closes edit without saving", () => {
        setup();
        fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]);

        fireEvent.change(screen.getByDisplayValue("1"), { target: { value: "10" } });
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
        expect(screen.getByText("1")).toBeInTheDocument();
    });

    it("if there are no reps or date then saving is impossible", () => {
        setup();
        fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]);

        fireEvent.change(screen.getByDisplayValue("1"), { target: { value: "" } });
        fireEvent.click(screen.getByRole("button", { name: "Save" }));
        expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    });
    
    // --- Delete
    it("deleting and then not confirming does not delete the row", () => {
        setup();

        vi.spyOn(window, "confirm").mockReturnValue(false);
        fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);
        expect(screen.getByText("1")).toBeInTheDocument();
    });

    it("deleting removes the entry from localStorage", () => {
        setup();

        vi.spyOn(window, "confirm").mockReturnValue(true);
        fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);
        expect(screen.queryByText("1")).not.toBeInTheDocument();
    });

    it("deleting removes the entry via backend", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(true);
        localStorage.setItem("token", "test-token");
        mockFetch
            .mockResolvedValueOnce({ ok: true, json: async () => defaultEntries })
            .mockResolvedValueOnce({ ok: true, json: async () => {} });
        
        setup();
        await waitFor(() => fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]));
        await waitFor(() => expect(screen.queryByText("1")).not.toBeInTheDocument());
    });

    it("shows error when backend fails", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(true);
        localStorage.setItem("token", "test-token");
        mockFetch
            .mockResolvedValueOnce({ ok: true, json: async () => defaultEntries })
            .mockResolvedValueOnce({ ok: false, json: async () => ({ errors: ["Error deleting"] }) });
        
        setup();
        await waitFor(() => fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]));
        await waitFor(() => expect(screen.getByText("Error deleting")).toBeInTheDocument());
    });

    it("shows error when deleting and backend is unreachable", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(true);
        localStorage.setItem("token", "test-token");
        mockFetch
            .mockResolvedValueOnce({ ok: true, json: async () => defaultEntries })
            .mockRejectedValue(new Error("Network error"));
        
        setup();
        await waitFor(() => fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]));
        await waitFor(() => expect(screen.getByText("Could not connect to server")).toBeInTheDocument());
    });

    // --- Pages

    it("no pages are shown if there are less than 6 entries", () => {
        setup();

        expect(screen.queryByText("1 / 2")).not.toBeInTheDocument();
    });

    it("page browsing works correctly", () => {
        setup(moreEntries);

        expect(screen.getByText("1 / 2"));
        expect(screen.queryByText("6")).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(screen.getByText("6")).toBeInTheDocument();
        expect(screen.getByText("2 / 2")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Previous" }));
        expect(screen.queryByText("6")).not.toBeInTheDocument();
        expect(screen.getByText("1 / 2")).toBeInTheDocument();
    });

    it("deleting last row in the page renders the page before", () => {
        setup(moreEntries);
        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(screen.getByText("6")).toBeInTheDocument();
        expect(screen.getByText("2 / 2")).toBeInTheDocument();

        vi.spyOn(window, "confirm").mockReturnValue(true);
        fireEvent.click(screen.getByRole("button", { name: "Delete" }));

        expect(screen.queryByText("6")).not.toBeInTheDocument();
        expect(screen.queryByText("2 / 2")).not.toBeInTheDocument();
    });
});