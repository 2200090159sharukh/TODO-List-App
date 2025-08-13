// ====== To-Do App ======
// Data model: { id: string, text: string, completed: boolean }

(function () {
  const STORAGE_KEY = 'todo.tasks.v1';

  const el = {
    form: document.getElementById('task-form'),
    input: document.getElementById('new-task-input'),
    list: document.getElementById('task-list'),
    itemsLeft: document.getElementById('items-left'),
    clearCompleted: document.getElementById('clear-completed'),
    filterButtons: Array.from(document.querySelectorAll('.filter-btn')),
  };

  let tasks = loadTasks();
  let currentFilter = 'all'; // 'all' | 'active' | 'completed'

  // --- Event bindings ---
  el.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = el.input.value.trim();
    if (!text) return;
    addTask(text);
    el.input.value = '';
    el.input.focus();
  });

  el.clearCompleted.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.completed);
    persist();
    render();
  });

  el.filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      el.filterButtons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      render();
    });
  });

  // --- Functions ---
  function addTask(text) {
    const task = { id: String(Date.now()), text, completed: false };
    tasks.push(task);
    persist();
    render();
  }

  function toggleTask(id) {
    const t = tasks.find(x => x.id === id);
    if (t) t.completed = !t.completed;
    persist();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    persist();
    render();
  }

  function startEditTask(id) {
    const li = el.list.querySelector(`li[data-id="${id}"]`);
    if (!li) return;
    const span = li.querySelector('.task-item__text');
    const current = span.textContent;

    // Create an input to edit
    const input = document.createElement('input');
    input.type = 'text';
    input.value = current;
    input.className = 'task-edit-input';
    input.style.padding = '6px 8px';
    input.style.background = '#0b1222';
    input.style.border = '1px solid #1f2937';
    input.style.borderRadius = '8px';
    input.style.color = 'inherit';

    // Replace span with input temporarily
    span.replaceWith(input);
    input.focus();
    input.setSelectionRange(current.length, current.length);

    const commit = () => {
      const val = input.value.trim();
      const task = tasks.find(t => t.id === id);
      if (task) {
        task.text = val || task.text; // keep old if empty
        persist();
      }
      render();
    };

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commit();
      if (e.key === 'Escape') render();
    });
    input.addEventListener('blur', commit);
  }

  function render() {
    // Filter tasks
    let visible = tasks;
    if (currentFilter === 'active') visible = tasks.filter(t => !t.completed);
    if (currentFilter === 'completed') visible = tasks.filter(t => t.completed);

    // Stats
    const remaining = tasks.filter(t => !t.completed).length;
    el.itemsLeft.textContent = String(remaining);

    // Clear list
    el.list.innerHTML = '';

    // Draw tasks
    for (const t of visible) {
      const li = document.createElement('li');
      li.className = 'task-item';
      li.dataset.id = t.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-item__checkbox';
      checkbox.checked = t.completed;
      checkbox.addEventListener('change', () => toggleTask(t.id));

      const span = document.createElement('span');
      span.className = 'task-item__text' + (t.completed ? ' is-completed' : '');
      span.textContent = t.text;

      const actions = document.createElement('div');
      actions.className = 'task-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'btn';
      editBtn.title = 'Edit task';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => startEditTask(t.id));

      const delBtn = document.createElement('button');
      delBtn.className = 'btn btn--danger';
      delBtn.title = 'Delete task';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => deleteTask(t.id));

      actions.append(editBtn, delBtn);
      li.append(checkbox, span, actions);
      el.list.appendChild(li);
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error('Failed to save to localStorage', err);
    }
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.warn('Failed to load tasks, starting fresh.', err);
      return [];
    }
  }

  // Initial paint
  render();
})();
