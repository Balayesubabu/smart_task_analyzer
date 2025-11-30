

// const BASE_URL = "http://127.0.0.1:8000";
const API_URL = "http://127.0.0.1:8000/api/tasks/analyze/";


const tasks = [];
const resultsEl = document.getElementById('results');
const bulkEl = document.getElementById('bulk');
const strategyEl = document.getElementById('strategy');

// Add single task
document.getElementById('add-task').addEventListener('click', () => {
  const title = document.getElementById('title').value.trim();
  if (!title) return alert('Title is required');

  const due_date = document.getElementById('due_date').value || null;
  const estimated_hours = parseInt(document.getElementById('estimated_hours').value || '1');
  const importance = parseInt(document.getElementById('importance').value || '5');
  const dependencies = document.getElementById('dependencies').value
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  const id = title.replace(/\s+/g, '_') + '_' + (tasks.length + 1);

  tasks.push({ id, title, due_date, estimated_hours, importance, dependencies });
  renderTasksList();
});

// Render pending tasks
function renderTasksList() {
  const list = document.createElement('div');
  list.innerHTML = '<h3>Pending Tasks</h3>';

  tasks.forEach(t => {
    const d = document.createElement('div');
    d.className = 'task';
    d.innerHTML = `
      <div>
        <strong>${t.title}</strong><br/>
        <small>due: ${t.due_date || '-'} • est: ${t.estimated_hours}h • imp: ${t.importance}</small>
      </div>
      <div>
        <button data-id="${t.id}" class="remove">Remove</button>
      </div>
    `;
    list.appendChild(d);
  });

  resultsEl.innerHTML = '';
  resultsEl.appendChild(list);

  document.querySelectorAll('.remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      const idx = tasks.findIndex(x => x.id === id);
      if (idx > -1) tasks.splice(idx, 1);
      renderTasksList();
    });
  });
}

// Analyze tasks
document.getElementById('analyze').addEventListener('click', async () => {
  let payload = tasks.slice();

  // Handle bulk JSON input
  if (bulkEl.value.trim()) {
    try {
      const bulk = JSON.parse(bulkEl.value);
      if (Array.isArray(bulk)) payload = bulk;
      else return alert('Bulk input must be a JSON array');
    } catch (e) {
      return alert('Invalid JSON in bulk input');
    }
  }

  if (payload.length === 0) return alert('No tasks to analyze');

  const strategy = strategyEl.value;
  resultsEl.innerHTML = '<em>Analyzing...</em>';

  try {
    const res = await fetch(`${BASE_URL}/api/tasks/analyze/?strategy=${strategy}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const err = await res.json();
      resultsEl.innerHTML = '<pre style="color:#ef4444">' + (err.detail || JSON.stringify(err)) + '</pre>';
      return;
    }

    const data = await res.json();
    displayResults(data);

  } catch (e) {
    console.error(e);
    resultsEl.innerHTML = `
      <pre style="color:#ef4444">
Could not contact backend. Make sure Django is running at ${BASE_URL}
Check console for more details.
      </pre>`;
  }
});

// Display analyzed results
function displayResults(data) {
  resultsEl.innerHTML = '<h3>Analyzed Tasks</h3>';

  data.forEach(t => {
    const div = document.createElement('div');
    div.className = 'task ' + (t.priority === 'High' ? 'p-high' : (t.priority === 'Medium' ? 'p-medium' : 'p-low'));
    div.innerHTML = `
      <div>
        <strong>${t.title}</strong> <small>(${t.priority})</small><br/>
        <small>Score: ${t.score}</small>
        <div><small>${t.explanation}</small></div>
      </div>
      <div>
        <small>due: ${t.due_date || '-'} • est: ${t.estimated_hours}h • imp: ${t.importance}</small>
      </div>
    `;
    resultsEl.appendChild(div);
  });

  // Top 3 suggestions
  const top = data.slice(0, 3);
  if (top.length) {
    const topDiv = document.createElement('div');
    topDiv.innerHTML = '<h4>Top suggestions</h4>';
    top.forEach(t => {
      const el = document.createElement('div');
      el.className = 'task ' + (t.priority === 'High' ? 'p-high' : (t.priority === 'Medium' ? 'p-medium' : 'p-low'));
      el.innerHTML = `<strong>${t.title}</strong><br/><small>${t.explanation}</small>`;
      topDiv.appendChild(el);
    });
    resultsEl.appendChild(topDiv);
  }
}

// Clear tasks and input
document.getElementById('clear').addEventListener('click', () => {
  tasks.length = 0;
  bulkEl.value = '';
  resultsEl.innerHTML = '';
});
