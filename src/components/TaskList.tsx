import type { Mode, Task } from "./types";

type TaskListProps = {
  tasks: Task[];
  handleToggleTask: (id: number) => void;
  handleDeleteTask: (id: number) => void;
  totalTasks: number;
  completedTasks: number;
  remainingTasks: number;
  darkMode: boolean;
};

function TaskList({
  tasks,
  handleToggleTask,
  handleDeleteTask,
  totalTasks,
  completedTasks,
  remainingTasks,
  darkMode,
}: TaskListProps) {
  const mainTextColor = darkMode ? "text-white" : "text-slate-900";

  return (
    <>
      <h3 className={`mb-3 mt-6 text-xl font-bold ${mainTextColor}`}>
        Today's Tasks
      </h3>

      <div className={`space-y-2 ${mainTextColor}`}>
        {tasks.map((task) => (
          <div
            key={task.id}
            className="flex items-center justify-between rounded-lg bg-slate-700 px-3 py-2"
          >
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => handleToggleTask(task.id)}
              />

              <span
                className={
                  task.completed ? "text-slate-400 line-through" : "text-white"
                }
              >
                {task.title}
              </span>
            </label>

            <button
              type="button"
              onClick={() => handleDeleteTask(task.id)}
              className="text-red-400 transition hover:text-red-600"
              aria-label={`Delete ${task.title}`}
            >
              🗑️
            </button>
          </div>
        ))}
      </div>

      <p className="mt-3 text-sm text-slate-400">
        Tasks: {totalTasks} | Completed: {completedTasks} | Left:{" "}
        {remainingTasks}
      </p>
    </>
  );
}

export default TaskList;
