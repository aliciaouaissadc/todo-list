const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const countEl = document.getElementById("todo-count");
const filterBtns = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed");

let todos = JSON.parse(localStorage.getItem("todos") || "[]");
let currentFilter = "all";

function save() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function updateCounter() {
  const remaining = todos.filter((todo) => !todo.done).length;
  countEl.textContent =
    remaining <= 1
      ? `${remaining} tâche restante`
      : `${remaining} tâches restantes`;
}

function startEditing(span, li, originalIndex) {
  const currentText = todos[originalIndex].text;
  const editInput = document.createElement("input");
  editInput.type = "text";
  editInput.value = currentText;
  editInput.className = "edit-input";

  let finished = false;

  const commit = () => {
    if (finished) return;
    finished = true;
    const nextText = editInput.value.trim();
    if (nextText) {
      todos[originalIndex].text = nextText;
      save();
    }
    render();
  };

  const cancel = () => {
    if (finished) return;
    finished = true;
    render();
  };

  editInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Escape") {
      cancel();
    }
  });

  editInput.addEventListener("blur", commit);

  li.replaceChild(editInput, span);
  editInput.focus();
  editInput.select();
}

function render() {
  list.innerHTML = "";

  const filteredTodos = todos.filter((todo) => {
    if (currentFilter === "active") return !todo.done;
    if (currentFilter === "completed") return todo.done;
    return true;
  });

  filteredTodos.forEach((todo) => {
    const originalIndex = todos.indexOf(todo);
    const li = document.createElement("li");
    if (todo.done) li.classList.add("done");

    const span = document.createElement("span");
    span.textContent = todo.text;
    span.title = "Clic : terminer · Double-clic : modifier";
    span.style.cursor = "pointer";

    let clickTimer = null;
    span.addEventListener("click", () => {
      clearTimeout(clickTimer);
      clickTimer = setTimeout(() => {
        todos[originalIndex].done = !todos[originalIndex].done;
        save();
        render();
      }, 220);
    });

    span.addEventListener("dblclick", (e) => {
      e.preventDefault();
      clearTimeout(clickTimer);
      startEditing(span, li, originalIndex);
    });

    const delBtn = document.createElement("button");
    delBtn.textContent = "Suppr.";
    delBtn.addEventListener("click", () => {
      todos.splice(originalIndex, 1);
      save();
      render();
    });

    li.append(span, delBtn);
    list.appendChild(li);
  });

  updateCounter();
}

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearCompletedBtn.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.done);
  save();
  render();
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  input.value = "";
  save();
  render();
});

render();

const themeToggle = document.getElementById("theme-toggle");

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  themeToggle.textContent = isDark ? "☀️" : "🌙";
}

const savedTheme = localStorage.getItem("theme") || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem("theme", nextTheme);
  applyTheme(nextTheme);
});