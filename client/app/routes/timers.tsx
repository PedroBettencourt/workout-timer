import React, { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { useNavigate } from "react-router";
import { formatTime, formatTimeSet } from "../components/utils";
import { changeTimeSet, TIME_SET } from "../../../shared/utils";
import StartIcon from "../assets/play.svg?react";
import PauseIcon from "../assets/pause.svg?react";
import ResetIcon from "../assets/reset.svg?react";

const COUNTDOWN = 5; // 5 seconds
const MAX_SECONDS = 3599; // 59:99

type Status = "idle" | "countdown" | "running" | "paused";

export default function Timers() {
  const [status, setStatus] = useState<Status>("idle");
  const [numTotalReps, setNumTotalReps] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0); // seconds passed
  const [repsDone, setRepsDone] = useState(0); // reps effectively done
  const navigate = useNavigate(); // navigates to the done page
  const [setDuration, setSetDuration] = useState(0);

  // Elapsed time counted from Date.now()
  useEffect(() => {
    if (status !== "running") return;

    let last = Date.now();

    const interval = setInterval(() => {
      const now = Date.now();
      const timePassed = (now - last) / 1000;
      last = now;

      setTimeElapsed((prev) => Math.min((prev + timePassed), TIME_SET));
    }, 50);
    
    return () => clearInterval(interval);
  }, [status]);

  const n = numTotalReps;
  const numReps = n > 0 ? Math.min(Math.floor((timeElapsed * n) / TIME_SET), n) : 0; // n > 0 check is to avoid NaN values displayed
  const repEnd = n > 0 ? (Math.min(numReps + 1, n) * TIME_SET) / n : 0;
  const timeRep = Math.max(repEnd - timeElapsed, 0);
  const timeSet = Math.max(TIME_SET - timeElapsed, 0);

  const repDuration = n > 0 ? TIME_SET / n : 1;
  const repProgress = n > 0 ? 1 - timeRep / repDuration : 0; // 0 to 1

  // Finish when the set is over
  useEffect(() => {
    if (status !== "running" || timeElapsed < TIME_SET) return;
    navigate("/done", { replace: true, state: repsDone > 0 ? repsDone : numReps });
  }, [status, timeElapsed, repsDone, numReps, navigate]);

  function handlePause() {
    setStatus("paused");
  };

  function handleResume() {
    setStatus("running");
  };

  function handleReset() {
    setStatus("idle");
    setTimeElapsed(0);
  };

  return (
    <main className="min-h-screen flex flex-col bg-(color:--background) p-8">
      <h1 className="mt-10 text-[70px] text-(color:--color) font-bold text-center">Workout Timer</h1>
      <div className="flex-1 flex items-center justify-center pb-36">
        {status === "idle" && (
          <Idle
            numTotalReps={numTotalReps}
            setNumTotalReps={setNumTotalReps}
            setTimeElapsed={setTimeElapsed}
            setRepsDone={setRepsDone}
            setStatus={setStatus}
            setDuration={setDuration}
            setSetDuration={setSetDuration}
          />
        )}

        {status === "countdown" && (
          <Countdown
            setStatus={setStatus}
          />
        )}

        {(status === "running" || status === "paused") && (
          <>
            <div className="grid grid-rows-2 grid-cols-2 gap-[100px]">
              <section className="col-span-full flex flex-col justify-center items-center gap-[10px]">
                <h2 className="text-[40px] font-semibold text-(color:--dark)">Your Reps</h2>
                <button
                  aria-label="add one rep"
                  data-testId="plus"
                  className="flex flex-col w-[260px] h-[197px] rounded-[10px] border-[2.5px] border-(color:--color) bg-(color:--color) overflow-hidden"
                  onClick={() => setRepsDone(prev => prev + 1)}
                >
                  <div className="flex items-center justify-center w-full h-[128px] rounded-[10px] border-[5px] border-(color:--color) bg-(color:--semilight) text-(color:--dark) text-[100px] font-bold">{repsDone}</div>
                  <div className="flex flex-1 items-center justify-center text-[100px] font-bold leading-none">
                    <span className="block translate-y-[-16px]">+</span>
                  </div>
                </button>
                <button
                  aria-label="remove one rep"
                  data-testId="minus"
                  className="flex justify-center items-center w-[260px] h-[50px] rounded-[10px] bg-(color:--semilight)"
                  onClick={() => setRepsDone(prev => Math.max(prev - 1, 0))}
                >
                  <span className="flex justify-center items-center text-[100px] font-bold translate-y-[-8px]">-</span>
                </button>
              </section>
              
              <section className="flex flex-col justify-center items-center">
                <div
                  className="relative w-[191px] h-[191px] rounded-full"
                  style={{
                    background: `conic-gradient(var(--contrast) 0deg ${repProgress * 360}deg, var(--lightcontrast) ${repProgress * 360}deg 360deg)`,
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <p className="font-bold text-[75px] text-(color:--background) tabular-nums">{formatTime(timeRep)}</p>
                  </div>
                </div>
                <div className="flex flex-col items-center font-medium text-[36px]">
                  <p>Rep Goal</p>
                  <p>{numReps} / {numTotalReps}</p>
                </div>
              </section>
            
              <section className="flex flex-col items-center gap-4">
                {status === "running" && (
                  <button
                    className="btn btn-accent w-[192px] h-[181px] flex items-center justify-center"
                    onClick={handlePause}
                    data-testId="pause"
                  >
                    <PauseIcon width={60} height={60} />
                  </button>
                )}
                {status === "paused" && (
                  <button
                    className="btn btn-accent w-[192px] h-[181px] flex items-center justify-center"
                    onClick={handleResume}
                    data-testId="resume"
                  >
                    <StartIcon width={60} height={60} />
                  </button>
                )}
                <button
                  className="btn btn-muted w-[192px] h-[96px] flex items-center justify-center"
                  onClick={handleReset}
                  data-testId="reset"
                >
                  <ResetIcon width={60} height={60} />
                </button>
              </section>
            </div>
            
            <section className="fixed bottom-0 w-full h-[100px] flex items-center justify-center bg-(color:--lightcontrast)">
              <div 
                className="absolute h-full left-0 bg-(color:--contrast)" 
                style={{ width: `${(1 - (timeSet / TIME_SET)) * 100}%` }}
              />
              <div className="relative h-full flex items-center justify-center">
                <p className="font-medium text-[36px] text-(color:--background) tabular-nums">
                  {formatTimeSet(timeSet)} / {formatTimeSet(TIME_SET)}
                </p>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function displayTime(time: number[]) {
  return `${time[0]}${time[1]}:${time[2]}${time[3]}`;
};

function secondsToDigits(seconds: number): number[] {
  const m1 = Math.floor(seconds / 600) % 10;
  const m2 = Math.floor(seconds / 60) % 10;
  const s1 = Math.floor((seconds % 60) / 10);
  const s2 = seconds % 10;
  return [m1, m2, s1, s2];
};

function Idle({numTotalReps, setNumTotalReps, setTimeElapsed, setRepsDone, setStatus, setDuration, setSetDuration} : {
  numTotalReps: number;
  setNumTotalReps: Dispatch<SetStateAction<number>>;
  setTimeElapsed: Dispatch<SetStateAction<number>>;
  setRepsDone: Dispatch<SetStateAction<number>>;
  setStatus: Dispatch<SetStateAction<Status>>;
  setDuration: number;
  setSetDuration: Dispatch<SetStateAction<number>>;
}) {

  const [digits, setDigits] = useState(setDuration > 0 
    ? secondsToDigits(setDuration)
    : [0, 0, 0, 0]);

  function handleStart() {
    // istanbul ignore next
    if (numTotalReps < 1) return;

    setTimeElapsed(0);
    setRepsDone(0);
    changeTimeSet(setDuration);
    setStatus("countdown");
  };

  function handleNumTotalRepsChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    const value = Math.max(Math.floor(Number(raw)) || 0, 0);
    const clamped = value;
    
    setNumTotalReps(clamped);
    setTimeElapsed(0);
    setRepsDone(0);
  };

  function handleSetDurationInput(e: React.KeyboardEvent) {
    if (e.key >= "0" && e.key <= "9") {
      e.preventDefault();
      if (digits[0] !== 0) return; // don't add digits if they're all full already
      const next = [...digits.slice(1), Number(e.key)];
      const mins = next[0] * 10 + next[1]
      if (mins > 59) return; // limit minutes to 59

      const seconds = mins * 60 + next[2] * 10 + next[3];
      if (seconds > MAX_SECONDS) return; // can't exceed 1 hour

      setDigits(next);
      setSetDuration(seconds);
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [0, ...digits.slice(0, 3)];
      setDigits(next);

      const seconds = next[1] * 60 + next[2] * 10 + next[3];
      setSetDuration(seconds);
      changeTimeSet(seconds);
    }
  };

  return (
    <form 
      className="flex flex-col gap-16 items-center" 
      onSubmit={(e) => {
        e.preventDefault(); 
        handleStart();
      }}
    >
      <div className="flex flex-col gap-2 items-center">
        <label className="text-(color:--dark) font-medium text-4xl" htmlFor="numTotalReps">Rep Goal</label>
        <div className="field">
          <input
            className="field-input"
            id="numTotalReps"
            type="number"
            min={1}
            step={1}
            autoComplete="off"
            value={numTotalReps || ""}
            placeholder="100"
            onChange={handleNumTotalRepsChange}
            required
          />
          <div className="flex flex-col w-[50px]">
            <button
              type="button"
              className="field-btn"
              data-testId="plus"
              onClick={() => {
                setNumTotalReps(prev => prev + 1)
              }}
            >
              <span className="inline-block rotate-180 translate-y-1">v</span>
            </button>
            <button
              type="button"
              className="field-btn"
              data-testId="minus"
              onClick={() => {
                if (numTotalReps !== 0) setNumTotalReps(prev => prev - 1)
              }}
            >
              <span className="inline-block -translate-y-1">v</span>
            </button>
          </div>
        </div>
      </div>
      
      <div className="flex flex-col gap-2 items-center">
        <label className="text-(color:--dark) font-medium text-4xl" htmlFor="setDuration">Set Duration</label>
        <div className="field">
          <input
              className="field-input"
              id="setDuration"
              type="text"
              autoComplete="off"
              value={digits.every(d => d === 0) ? "" : displayTime(digits)}
              placeholder="20:00"
              onKeyDown={handleSetDurationInput}
              readOnly
              required
          />
          <div className="flex flex-col w-[50px]">
            <button
              type="button"
              className="field-btn"
              data-testId="plusSet"
              onClick={() => {
                  const next = Math.min(MAX_SECONDS, setDuration + 60);
                  setSetDuration(next);
                  changeTimeSet(next);
                  setDigits(secondsToDigits(next));
              }}
            >
              <span className="inline-block rotate-180 translate-y-1">v</span>
            </button>
            <button
              type="button"
              className="field-btn"
              data-testId="minusSet"
              onClick={() => {
                  const next = Math.max(0, setDuration - 60);
                  setSetDuration(next);
                  changeTimeSet(next);
                  setDigits(secondsToDigits(next));
              }}
            >
              <span className="inline-block -translate-y-1">v</span>
            </button>
          </div>
        </div>
      </div>
      
      <button 
        type="submit"
        className="btn btn-accent w-[260px] h-[100px] flex items-center justify-center"
        data-testId="start"
        disabled={!numTotalReps || !setDuration}
      >
        <StartIcon width={50} height={50} />
      </button>
    </form>
  )
}

function Countdown({setStatus}: {setStatus: Dispatch<SetStateAction<Status>>}) {
  const [countdown, setCountdown] = useState(COUNTDOWN);

    useEffect(() => {
      const end = Date.now() + COUNTDOWN * 1000;

      const interval = setInterval(() => {
        const left = (end - Date.now()) / 1000;
        
        if (left <= 0) {
          setStatus("running");
          clearInterval(interval);
          return;
        };

      setCountdown(left);
    }, 50);

    return () => clearInterval(interval);
  }, []);


  return (
    <div className="flex items-center justify-center w-[300px] h-[300px] rounded-full bg-(color:--contrast)">
      <p className="text-[120px] font-bold text-(color:--background) leading-none">
        {Math.ceil(countdown)}
      </p>
    </div>
  );
}