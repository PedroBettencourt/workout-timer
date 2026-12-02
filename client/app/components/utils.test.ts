import { describe, expect, it } from "vitest";
import { formatTime, formatDate, dateFromISO, dateToISO } from "./utils";
import { changeTimeSet, TIME_SET, MAX_REPS } from "../../../shared/utils"

describe("formatTime", () => {
    it("shows only seconds under 1 minute", () => {
        expect(formatTime(50.5)).toBe("50.5");
    });

    it("shows minutes after 60 seconds", () => {
        expect(formatTime(70)).toBe("1:10.0");
    });

    it("shows minutes and seconds correctly below 70 seconds", () => {
        expect(formatTime(67)).toBe("1:07.0");
    });
});

describe("date helpers", () => {
    it("formats date to desired format", () => {
        expect(formatDate(new Date ("November 20 2026 10:20:30"))).toBe("20/11/2026, 10:20")
    });

    it("round-trips ISO format to input to ISO", () => {
        const iso = "2026-11-20T10:20:00.000Z";
        expect(dateToISO(dateFromISO(iso))).toBe(iso);
    });

    it("gets local date from iso format", () => {
        expect(dateFromISO("2026-11-20T10:20:30.000Z")).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    });
});

describe("changeTimeSet", () => {
    it("updates set time and max reps", () => {
        changeTimeSet(50);
        expect(TIME_SET).toBe(50);
        expect(MAX_REPS).toBe(50);
    });
});