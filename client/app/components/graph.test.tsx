import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Graph, { buildChartData, buildDayTicks } from "./graph";
import type { WorkoutSetProps } from "./utils";
  
const data: WorkoutSetProps[] = [
    { id: "1", date: "2026-01-01T00:00:00.000Z", reps: 1 },
    { id: "2", date: "2026-02-02T00:00:00.000Z", reps: 2, type: "sixcount" },
];

const shortDate = new Intl.DateTimeFormat("en-gb", { day: "2-digit", month: "2-digit" });

describe("Graph", () => {
    it("renders without crashing", () => {
        render (<Graph data={data} />);    
    });

    it("renders with empty data", () => {
        render (<Graph data={[]} />);
    })
});

describe("Graph array functions", () => {
    it("sorts by date from oldest to newest", () => {
        const result = buildChartData(data);

        expect(result[1].date).toBeGreaterThan(result[0].date);
    });

    it("puts reps under a type key", () => {
        const result = buildChartData(data);

        expect(result[0].none).toBe(1);
        expect(result[1].sixcount).toBe(2);
    });

    it("returns one tick per day", () => {
        const data = [
            { date: new Date("2026-01-01T08:00:00.000Z").getTime() },
            { date: new Date("2026-01-01T20:00:00.000Z").getTime() },
            { date: new Date("2026-01-02T08:00:00.000Z").getTime() },
        ];
        
        const ticks = buildDayTicks(data, shortDate);
        expect(ticks).toHaveLength(2);
    })
})