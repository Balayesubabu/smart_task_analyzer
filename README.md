# Task Analyzer - Complete Project

## What this is
A complete local project (Django backend + simple frontend) implementing the "Smart Task Analyzer" assignment.

## How to run (VS Code)
1. 
   bash
   cd backend
   python -m venv venv
   # activate venv
   source venv/bin/activate   # mac/linux
   venv\\Scripts\\activate    # windows
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py runserver
   ```
3. Open `frontend/index.html` with Live Server (or open file in browser). The frontend expects backend at `http://127.0.0.1:8000`.

## API
- POST `/api/tasks/analyze/?strategy=<strategy>`
  - body: JSON array of tasks. Each task fields: `id` (optional), `title`, `due_date` (YYYY-MM-DD), `estimated_hours`, `importance` (1-10), `dependencies` (list of ids)
  - strategies: `smart_balance` (default), `fastest_wins`, `high_impact`, `deadline_driven`
  - response: sorted list with `score`, `priority`, and `explanation`

- GET `/api/tasks/suggest/` (simple message; use analyze to get suggestions)

## Algorithm (summary ~320 words)
The scoring algorithm balances four components: **urgency**, **importance**, **effort**, and **dependencies**. Each component is mapped to a numeric sub-score and combined into a total priority score which is then adjusted per the chosen strategy.

**Urgency:** Calculated from the task's due date relative to today. Future due dates produce moderate urgency while past-due tasks receive a larger boost (scaled) to ensure they surface quickly. This avoids starvation of overdue items. Urgency is roughly within 0–40 depending on how overdue a task is.

**Importance:** Directly maps the user-provided 1–10 rating to a 0–30 range, making importance a strong factor in the overall score.

**Effort:** Shorter tasks are rewarded as "quick wins". Estimated hours are inverted into a 0–20 score — the fewer the hours, the higher this contribution.

**Dependencies:** Tasks that block others gain additional weight. The count of dependencies is converted into up to 10 extra points.

The base score is the sum of these components. Four strategies modify the combination weights:
- **Smart Balance (default):** Balanced combination of all components.
- **Fastest Wins:** Boosts the effort component to prefer quick tasks.
- **High Impact:** Strongly favors importance.
- **Deadline Driven:** Strongly favors urgency due to approaching deadlines.

Edge cases handled:
- Missing fields are defaulted (importance 5, estimated_hours 1).
- Invalid dates are treated as no due date (low urgency).
- Circular dependencies are detected and rejected with a clear error (400).

This approach produces transparent numeric scores and human-readable explanations for each score component. It is intentionally simple and explainable while being configurable via strategies. With more time, weights could be made user-configurable, weekend-aware date intelligence, and a learning loop that adjusts weights based on user feedback.

## Tests
Run tests from backend:
```bash
python manage.py test
```

## Future improvements
- UI polish, sorting toggles, dependency graph visualization, holiday-aware urgency, persist tasks to DB, authentication for multi-user.


