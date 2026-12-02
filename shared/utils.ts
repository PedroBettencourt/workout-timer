export let TIME_SET = 1 * 20;
export let MAX_REPS = TIME_SET;

export function changeTimeSet(newTime: number) {
    TIME_SET = newTime;
    MAX_REPS = newTime;
};

export interface WorkoutSetProps {
    id: string;
    date: string;
    reps: number;
    type?: WorkoutType;
}

export type WorkoutType = "sixcount" | "navyseals" | "none";