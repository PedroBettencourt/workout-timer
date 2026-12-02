import { render, screen, act, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Routes, Route, useLocation } from "react-router";
import Timers from "./timers";
import { TIME_SET } from "../../../shared/utils";

function Done() {
    const location = useLocation();
    return <p>Done - {String(location.state)}</p>;
}

function setup() {
    render(
        <MemoryRouter>
            <Routes>
                <Route index element={<Timers />} />
                <Route path="/done" element={<Done />} />
            </Routes>
        </MemoryRouter>
    );
};

function startWith(reps: string) {
    fireEvent.change(screen.getByLabelText(/rep amount/i), { target: { value: reps } });
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
}

const finishCountdown = () => act(() => vi.advanceTimersByTime(5100));
const finishSet = () => act(() => vi.advanceTimersByTime(TIME_SET * 1000 + 100));

describe("Timers", () => {
    
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("without reps or reps below 1 the start button is disabled", () => {
        setup();
        expect(screen.getByRole("button", { name: "Start" })).toBeDisabled();

        fireEvent.change(screen.getByLabelText(/rep amount/i), { target: { value: "0" } });
        expect(screen.getByRole("button", { name: "Start" })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "Start" }));

        finishCountdown();
        expect(screen.queryByRole("button", { name: "Pause" })).not.toBeInTheDocument();
    });

    it("pressing Enter in the rep input starts the countdown", () => {
        setup();
        fireEvent.change(screen.getByLabelText(/rep amount/i), { target: { value: "10" } });
        fireEvent.submit(screen.getByLabelText(/rep amount/i).closest("form")!);

        expect(screen.getByText("5")).toBeInTheDocument();
    });

    it("counts down 5 seconds and then starts", () => {
        setup();
        startWith("10");

        expect(screen.getByText("5")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Pause" })).not.toBeInTheDocument();

        finishCountdown();

        expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
    });

    it("timers work properly", () => {
        setup();
        startWith("10");
        finishCountdown();

        const repTime = TIME_SET / 10;

        expect(screen.getByText(`${repTime}.0`)).toBeInTheDocument();
        expect(screen.getByText(`${TIME_SET}.0 left`)).toBeInTheDocument();

        // Advances 1 rep
        act(() => vi.advanceTimersByTime(repTime * 1000));
        expect(screen.getByText(`${repTime}.0`)).toBeInTheDocument();
        expect(screen.getByText(`${TIME_SET - repTime}.0 left`)).toBeInTheDocument();
    });

    it("pausing and resuming buttons work", () => {
        setup();
        startWith("10");
        finishCountdown();

        const pause = screen.getByRole("button", { name: "Pause" });
        expect(pause).toBeInTheDocument();
        fireEvent.click(pause);

        const resume = screen.getByRole("button", { name: "Resume" });
        expect(resume).toBeInTheDocument();
        fireEvent.click(resume);

        expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    });

    it("reset during countdown goes back to idle", () => {
        setup();
        startWith("10");

        fireEvent.click(screen.getByRole("button", { name: "Reset" }));
        
        expect(screen.getByRole("button", { name: "Start" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Pause" })).not.toBeInTheDocument();
    });

    it("reset during running goes back to idle", () => {
        setup();
        startWith("10");
        finishCountdown();

        // Advances 100ms
        act(() => vi.advanceTimersByTime(100));

        fireEvent.click(screen.getByRole("button", { name: "Reset" }));
        
        expect(screen.getByRole("button", { name: "Start" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Pause" })).not.toBeInTheDocument();
    });

    it("manual rep buttons work properly", () => {
        setup();
        startWith("10");
        finishCountdown();
        const plus = screen.getByTestId("plus");
        const minus = screen.getByTestId("minus");

        fireEvent.click(plus);
        fireEvent.click(plus);
        expect(screen.getByText("2")).toBeInTheDocument();
        fireEvent.click(minus);
        expect(screen.getByText("1")).toBeInTheDocument();
    });

    it("navigates to done after set finishes with no manual reps", () => {
        setup();
        startWith("10");
        finishCountdown();
        finishSet();

        expect(screen.getByText("Done - 10")).toBeInTheDocument();
    });

    it("navigates to done after set finishes with manual reps done", () => {
        setup();
        startWith("10");
        finishCountdown();
        const plus = screen.getByTestId("plus");
        fireEvent.click(plus);
        fireEvent.click(plus);

        finishSet();
        expect(screen.getByText("Done - 2")).toBeInTheDocument();
    });
});