import {
  CartesianGrid,
  Label,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { type WorkoutSetProps, type WorkoutType } from "../../../shared/utils";
import { formatDate, TYPES } from "./utils";
import { useMemo } from "react";

const shortDate = new Intl.DateTimeFormat("en-gb", { day: "2-digit", month: "2-digit" });

const TYPE_COLORS: Record<WorkoutType, string> = {
    sixcount: "var(--color)",
    navyseals: "var(--contrast)",
    other: "var(--lightcontrast)",
};

export function buildChartData(data: WorkoutSetProps[]) {
    return [...data]
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((item) => ({ 
                date: new Date(item.date).getTime(), 
                [item.type ?? "other"]: item.reps 
            }));
};

export function buildDayTicks(chartData: { date: number }[], formatter: Intl.DateTimeFormat) {
    return [...new Map (
        chartData.map(p => [formatter.format(p.date), p.date])
    ).values()]
};

export default function Graph({data}: {data: WorkoutSetProps[]}) {

    const chartData = useMemo(() => buildChartData(data), [data]);

    // Multiple entries on the same day make only 1 tick
    const dayTicks = useMemo(() => buildDayTicks(chartData, shortDate), [chartData]);

    return(
        <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 24, bottom: 24, left: 8 }}>
                    <CartesianGrid stroke="var(--contrast)" vertical={false} />
                    <XAxis
                        dataKey="date"
                        type="number"
                        scale="time"
                        domain={["dataMin", "dataMax"]}
                        ticks={dayTicks}
                        tickFormatter={(date) => shortDate.format(date)}
                        stroke="var(--lightcontrast)"
                        tickLine={false}
                        tickMargin={8}
                    >
                        <Label value="Date" position="bottom" offset={8} fill="var(--lightcontrast)" />
                    </XAxis>
                    <YAxis 
                        stroke="var(--lightcontrast)" 
                        allowDecimals={false} 
                        tickLine={false}
                        tickMargin={8}
                    >
                        <Label value="Reps" position="insideLeft" angle={-90} style={{ textAnchor: "middle" }} fill="var(--lightcontrast)" />
                    </YAxis>
                    <Tooltip
                        labelFormatter={(date) => formatDate(new Date(Number(date)))}
                        contentStyle={{ background: "var(--contrast)", border: "none", borderRadius: 12 }}
                    />
                    <Legend position="top" offset={6} />
                    {TYPES.map(type => (
                        <Line 
                            key={type.value} 
                            type="monotone" 
                            dataKey={type.value} 
                            name={type.label}
                            stroke={TYPE_COLORS[type.value]} 
                            strokeWidth={2} 
                            connectNulls
                        />
                    ))}
                </LineChart>
            </ResponsiveContainer>
        </div>
    )
}