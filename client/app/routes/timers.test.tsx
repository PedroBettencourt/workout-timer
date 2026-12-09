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

function start(reps: string = "10") {
    fireEvent.change(screen.getByLabelText(/rep goal/i), { target: { value: reps } });
    for (const key of ["2", "0", "0", "0"]) {
        fireEvent.keyDown(screen.getByLabelText(/set duration/i), { key });
    }
    fireEvent.click(screen.getByTestId("start"));
}

const finishCountdown = () => act(() => vi.advanceTimersByTime(5100));
const finishSet = () => act(() => vi.advanceTimersByTime(TIME_SET * 1000 + 100));

describe("Timers", () => {
    
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("without reps or set duration the start button is disabled", () => {
        setup();
        expect(screen.getByTestId("start")).toBeDisabled();

        fireEvent.change(screen.getByLabelText(/rep goal/i), { target: { value: "0" } });
        expect(screen.getByTestId("start")).toBeDisabled();
        fireEvent.click(screen.getByTestId("start"));

        finishCountdown();
        expect(screen.queryByTestId("Pause")).not.toBeInTheDocument();
    });

    it("pressing Enter in the rep input starts the countdown", () => {
        setup();
        fireEvent.change(screen.getByLabelText(/rep goal/i), { target: { value: "10" } });
        fireEvent.submit(screen.getByLabelText(/rep goal/i).closest("form")!);

        expect(screen.getByText("5")).toBeInTheDocument();
    });

    it("manual buttons work properly for changing reps", () => {
        setup();
        const plus = screen.getByTestId("plus");
        const minus = screen.getByTestId("minus");

        fireEvent.click(plus);
        fireEvent.click(plus);
        expect(screen.getByDisplayValue("2")).toBeInTheDocument();
        fireEvent.click(minus);
        expect(screen.getByDisplayValue("1")).toBeInTheDocument();
    });

    it("manual buttons work properly for changing set time", () => {
        setup();
        const plus = screen.getByTestId("plusSet");
        const minus = screen.getByTestId("minusSet");

        fireEvent.click(plus);
        fireEvent.click(plus);
        expect(screen.getByDisplayValue("02:00")).toBeInTheDocument();
        fireEvent.click(minus);
        expect(screen.getByDisplayValue("01:00")).toBeInTheDocument();
    });

    it("changing set time works properly with the keyboard", () => {
        setup();
        const setInput = screen.getByLabelText(/set duration/i);

        fireEvent.keyDown(setInput, { key: "1" });
        fireEvent.keyDown(setInput, { key: "2" });
        expect(screen.getByDisplayValue("00:12")).toBeInTheDocument();

        fireEvent.keyDown(setInput, { key: "Backspace" });
        expect(screen.getByDisplayValue("00:01")).toBeInTheDocument();
    });

    it("counts down 5 seconds and then starts", () => {
        setup();
        start();

        expect(screen.getByText("5")).toBeInTheDocument();
        expect(screen.queryByTestId("Pause")).not.toBeInTheDocument();

        finishCountdown();

        expect(screen.getByTestId("pause")).toBeInTheDocument();
        expect(screen.getByTestId("reset")).toBeInTheDocument();
    });

    it("timers work properly", () => {
        setup();
        start();
        finishCountdown();

        const repTime = TIME_SET / 10;

        expect(screen.getByText("2:00")).toBeInTheDocument();
        expect(screen.getByText(`20:00 / 20:00`)).toBeInTheDocument();

        // Advances 1 rep
        act(() => vi.advanceTimersByTime(repTime * 1000 + 50));
        expect(screen.getByText("2:00")).toBeInTheDocument();
        expect(screen.getByText("17:59 / 20:00")).toBeInTheDocument();
    });

    it("pausing and resuming buttons work", () => {
        setup();
        start();
        finishCountdown();

        const pause = screen.getByTestId("pause");
        expect(pause).toBeInTheDocument();
        fireEvent.click(pause);

        const resume = screen.getByTestId("resume");
        expect(resume).toBeInTheDocument();
        fireEvent.click(resume);

        expect(screen.getByTestId("pause")).toBeInTheDocument();
    });

    it("reset during running goes back to idle", () => {
        setup();
        start();
        finishCountdown();

        // Advances 100ms
        act(() => vi.advanceTimersByTime(100));

        fireEvent.click(screen.getByTestId("reset"));
        
        expect(screen.getByTestId("start")).toBeInTheDocument();
        expect(screen.queryByTestId("Pause")).not.toBeInTheDocument();
    });

    it("manual rep buttons work properly", () => {
        setup();
        start();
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
        start();
        finishCountdown();
        finishSet();

        expect(screen.getByText("Done - 10")).toBeInTheDocument();
    });

    it("navigates to done after set finishes with manual reps done", () => {
        setup();
        start();
        finishCountdown();
        const plus = screen.getByTestId("plus");
        fireEvent.click(plus);
        fireEvent.click(plus);

        finishSet();
        expect(screen.getByText("Done - 2")).toBeInTheDocument();
    });
});