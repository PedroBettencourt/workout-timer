export let TIME_SET = 1 * 20;

export function changeTimeSet(newTime: number) {
    TIME_SET = newTime;
};

export interface WorkoutSetProps {
    id: string;
    date: string;
    reps: number;
    type?: WorkoutType;
}

export type WorkoutType = "sixcount" | "navyseals" | "other";