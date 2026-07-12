import { useEffect, useState } from "react";

import ProgressRing from "./components/ProgressRing";
import TaskList from "./components/TaskList";
import { WORK_TIME } from "./constants";
import type { Mode, Task } from "./types";
function App() {
  const [workDuration, setWorkDuration] = useState(() => {
    const savedTimer = localStorage.getItem("timer");

    if (!savedTimer) return 25;

    const data = JSON.parse(savedTimer);

    return data.workDuration ?? 25;
  });

  const [breakDuration, setBreakDuration] = useState(() => {
    const savedTimer = localStorage.getItem("timer");

    if (!savedTimer) return 5;

    const data = JSON.parse(savedTimer);

    return data.breakDuration ?? 5;
  });

  const [longBreakDuration, setLongBreakDuration] = useState(() => {
    const savedTimer = localStorage.getItem("timer");

    if (!savedTimer) return 15;

    const data = JSON.parse(savedTimer);

    return data.longBreakDuration ?? 15;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const savedTimer = localStorage.getItem("timer");

    if (!savedTimer) return [];

    const data = JSON.parse(savedTimer);

    return data.tasks ?? [];
  });

  const [taskName, setTaskName] = useState(() => {
    const savedTimer = localStorage.getItem("timer");

    if (!savedTimer) return "";

    const data = JSON.parse(savedTimer);

    return data.taskName ?? "";
  });

  const [seconds, setSeconds] = useState(() => {
    const savedTimer = localStorage.getItem("timer");

    if (!savedTimer) return WORK_TIME;

    const data = JSON.parse(savedTimer);

    return data.seconds ?? WORK_TIME;
  });

  const [isRunning, setIsRunning] = useState(() => {
    const savedTimer = localStorage.getItem("timer");

    if (!savedTimer) return false;

    const data = JSON.parse(savedTimer);

    return data.isRunning ?? false;
  });

  const [mode, setMode] = useState<Mode>(() => {
    const savedTimer = localStorage.getItem("timer");

    if (!savedTimer) return "work";

    const data = JSON.parse(savedTimer);

    return data.mode ?? "work";
  });

  const [completedSessions, setCompletedSessions] = useState(() => {
    const savedTimer = localStorage.getItem("timer");

    if (!savedTimer) return 0;

    const data = JSON.parse(savedTimer);

    return data.completedSessions ?? 0;
  });

  const [darkMode, setDarkMode] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  function handleStart() {
    setIsRunning((previousValue: boolean) => !previousValue);
  }

  function handleReset() {
    setIsRunning(false);
    setSeconds(workDuration * 60);
    setMode("work");
    setCompletedSessions(0);
  }

  function handleSkip() {
    setIsRunning(false);

    if (mode === "work") {
      setMode("break");
      setSeconds(breakDuration * 60);
      return;
    }

    setMode("work");
    setSeconds(workDuration * 60);
  }

  function handleAddTask() {
    const trimmedTaskName = taskName.trim();

    if (!trimmedTaskName) return;

    const newTask: Task = {
      id: Date.now(),
      title: trimmedTaskName,
      completed: false,
    };

    setTasks((previousTasks) => [...previousTasks, newTask]);
    setTaskName("");
  }

  function handleToggleTask(id: number) {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
            }
          : task,
      ),
    );
  }

  function handleDeleteTask(id: number) {
    setTasks((previousTasks) => previousTasks.filter((task) => task.id !== id));
  }

  function playSound() {
    if (!soundEnabled) return;

    const audio = new Audio("/universfield-new-notification-040-493469.mp3");

    audio.play().catch((error) => {
      console.error("Could not play sound:", error);
    });
  }

  function showNotification(title: string, body: string) {
    if (!("Notification" in window)) return;

    if (Notification.permission === "granted") {
      new Notification(title, { body });
    }
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  const radius = 110;
  const circumference = 2 * Math.PI * radius;

  const totalTime =
    mode === "work"
      ? workDuration * 60
      : mode === "break"
        ? breakDuration * 60
        : longBreakDuration * 60;

  const progress = seconds / totalTime;
  const dashOffset = circumference * (1 - progress);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const remainingTasks = totalTasks - completedTasks;

  useEffect(() => {
    const modeIcon = mode === "work" ? "🍅" : mode === "break" ? "☕" : "🌴";

    document.title = `${modeIcon} ${minutes}:${remainingSeconds
      .toString()
      .padStart(2, "0")} - Pomodoro`;
  }, [minutes, remainingSeconds, mode]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "timer",
      JSON.stringify({
        seconds,
        isRunning,
        mode,
        completedSessions,
        workDuration,
        breakDuration,
        longBreakDuration,
        taskName,
        tasks,
      }),
    );
  }, [
    seconds,
    isRunning,
    mode,
    completedSessions,
    workDuration,
    breakDuration,
    longBreakDuration,
    taskName,
    tasks,
  ]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSeconds((previousSeconds: number) => {
        if (previousSeconds > 1) {
          return previousSeconds - 1;
        }

        setIsRunning(false);
        playSound();

        if (mode === "work") {
          showNotification("Work completed!", "Time for a break ☕");

          const newCount = completedSessions + 1;

          setCompletedSessions(newCount);

          if (newCount % 4 === 0) {
            setMode("longBreak");
            return longBreakDuration * 60;
          }

          setMode("break");
          return breakDuration * 60;
        }

        showNotification("Break finished!", "Back to work 🍅");
        setMode("work");

        return workDuration * 60;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    isRunning,
    mode,
    completedSessions,
    workDuration,
    breakDuration,
    longBreakDuration,
    soundEnabled,
  ]);

  const mainTextColor = darkMode ? "text-white" : "text-slate-900";

  return (
    <div
      className={`min-h-screen px-4 py-8 ${
        darkMode ? "bg-slate-900" : "bg-slate-100"
      }`}
    >
      <div
        className={`mx-auto w-full max-w-[450px] rounded-2xl p-8 text-center shadow-xl ${
          darkMode ? "bg-slate-800" : "bg-white"
        }`}
      >
        <h2 className={`mb-6 text-3xl font-bold ${mainTextColor}`}>
          {mode === "work"
            ? "🍅 Work"
            : mode === "break"
              ? "☕ Break"
              : "🌴 Long Break"}
        </h2>

        <div className="mb-6 flex gap-2">
          <input
            className="min-w-0 flex-1 rounded-lg bg-slate-700 px-4 py-2 text-center text-white outline-none placeholder:text-slate-400"
            type="text"
            placeholder="What are you working on?"
            value={taskName}
            onChange={(event) => setTaskName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleAddTask();
              }
            }}
          />

          <button
            type="button"
            className="rounded-lg bg-green-500 px-4 py-2 text-white transition hover:bg-green-600"
            onClick={handleAddTask}
          >
            Add
          </button>
        </div>

        <ProgressRing
          radius={radius}
          circumference={circumference}
          dashOffset={dashOffset}
          minutes={minutes}
          remainingSeconds={remainingSeconds}
          darkMode={darkMode}
        />

        <div className="mb-6 flex justify-center gap-2 text-2xl">
          {Array.from({ length: 6 }).map((_, index) => (
            <span key={index}>{index < completedSessions ? "🍅" : "⚪"}</span>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="rounded-lg bg-red-500 px-5 py-3 text-white transition hover:bg-red-600"
            onClick={handleStart}
          >
            {isRunning ? "Pause" : "Start"}
          </button>

          <button
            type="button"
            className="rounded-lg bg-green-500 px-5 py-3 text-white transition hover:bg-green-600"
            onClick={handleReset}
          >
            Reset
          </button>

          <button
            type="button"
            className="rounded-lg bg-blue-500 px-5 py-3 text-white transition hover:bg-blue-600"
            onClick={handleSkip}
          >
            Skip
          </button>

          <button
            type="button"
            className="rounded-lg bg-slate-600 px-4 py-2 text-white transition hover:bg-slate-700"
            onClick={() => setDarkMode((previousValue) => !previousValue)}
          >
            {darkMode ? "☀️ Light mode" : "🌙 Dark mode"}
          </button>
        </div>

        <TaskList
          tasks={tasks}
          handleToggleTask={handleToggleTask}
          handleDeleteTask={handleDeleteTask}
          totalTasks={totalTasks}
          completedTasks={completedTasks}
          remainingTasks={remainingTasks}
          darkMode={darkMode}
        />

        <div className={`mt-6 space-y-4 ${mainTextColor}`}>
          <label className="block">
            Work duration: {workDuration} min
            <input
              className="w-full"
              type="range"
              min="1"
              max="60"
              value={workDuration}
              onChange={(event) => setWorkDuration(Number(event.target.value))}
            />
          </label>

          <label className="block">
            Short break: {breakDuration} min
            <input
              className="w-full"
              type="range"
              min="1"
              max="30"
              value={breakDuration}
              onChange={(event) => setBreakDuration(Number(event.target.value))}
            />
          </label>

          <label className="block">
            Long break: {longBreakDuration} min
            <input
              className="w-full"
              type="range"
              min="1"
              max="60"
              value={longBreakDuration}
              onChange={(event) =>
                setLongBreakDuration(Number(event.target.value))
              }
            />
          </label>

          <label className="flex items-center justify-center gap-2">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(event) => setSoundEnabled(event.target.checked)}
            />
            Enable sound
          </label>
        </div>
      </div>
    </div>
  );
}

export default App;
