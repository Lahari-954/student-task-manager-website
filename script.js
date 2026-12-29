/* ===== Student Task Manager ===== */
// Data model: one array of task objects, re-rendered on every change.
// Each task: { id, text, date, completed }

const STORAGE_KEY = "studentTasks";

let tasks = loadTasks();
let currentFilter = "all";

/* ---- Element references ---- */
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskDate = document.getElementById("task-date");
const taskList = document.getElementById("task-list");
const filterBar = document.getElementById("filter-bar");
const taskCounter = document.getElementById("task-counter");
const emptyState = document.getElementById("empty-state");

/* ---- Persistence (localStorage) ---- */
function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/* ---- Core render function ---- */
function render() {
  // Decide which tasks to show based on the active filter
  const visible = tasks.filter((task) => {
    if (currentFilter === "pending") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  // Build the list
  taskList.innerHTML = "";
  visible.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item" + (task.completed ? " completed" : "");
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.title = "Mark as completed";

    const info = document.createElement("div");
    info.className = "task-info";

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.text;

    info.appendChild(title);
    if (task.date) {
      const dateEl = document.createElement("div");
      dateEl.className = "task-date";
      dateEl.textContent = "📅 Due: " + formatDate(task.date);
      info.appendChild(dateEl);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "🗑️";
    deleteBtn.title = "Delete task";

    li.append(checkbox, info, deleteBtn);
    taskList.appendChild(li);
  });

  // Empty state message
  const showEmpty = visible.length === 0;
  emptyState.classList.toggle("hidden", !showEmpty);

  updateCounter();
}

/* ---- Counter ---- */
function updateCounter() {
  const done = tasks.filter((t) => t.completed).length;
  taskCounter.textContent =
    tasks.length === 0
      ? ""
      : `${done} of ${tasks.length} task${tasks.length === 1 ? "" : "s"} completed`;
}

/* ---- Helpers ---- */
function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* ---- Add task ---- */
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();

  if (!text) {
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: Date.now().toString(),
    text: text,
    date: taskDate.value || null,
    completed: false,
  });

  taskInput.value = "";
  taskDate.value = "";
  taskInput.focus();

  saveTasks();
  render();
});

/* ---- Complete & delete (event delegation on the list) ---- */
taskList.addEventListener("click", (e) => {
  const li = e.target.closest(".task-item");
  if (!li) return;

  const task = tasks.find((t) => t.id === li.dataset.id);
  if (!task) return;

  if (e.target.classList.contains("task-check")) {
    task.completed = e.target.checked;
    saveTasks();
    render();
  }

  if (e.target.classList.contains("btn-delete")) {
    tasks = tasks.filter((t) => t.id !== task.id);
    saveTasks();
    render();
  }
});

/* ---- Filters ---- */
filterBar.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;

  document
    .querySelectorAll(".filter-btn")
    .forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  currentFilter = btn.dataset.filter;
  render();
});

/* ---- Initial load ---- */
render();
