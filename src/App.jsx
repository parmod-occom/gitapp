import { useCallback, useEffect, useState } from "react";
import { api, API_URL } from "./api.js";

const POLL_MS = 3000; // refresh so changes from other devices show up

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [health, setHealth] = useState(null);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [h, list] = await Promise.all([api.health(), api.list()]);
      setHealth(h);
      setTasks(list);
      setError("");
    } catch (e) {
      setHealth(null);
      setError(`Can't reach the API at ${API_URL} (${e.message})`);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  const run = (action) => async (...args) => {
    try {
      await action(...args);
      await refresh();
    } catch (e) {
      setError(e.message);
    }
  };

  const add = run(async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await api.add(title);
    setTitle("");
  });
  const toggle = run((t) => api.toggle(t.id, !t.done));
  const remove = run((t) => api.remove(t.id));

  const open = tasks.filter((t) => !t.done).length;

  return (
    <main>
      <header>
        <h1>Team Board</h1>
        <span className={`status ${health ? "ok" : "down"}`}>
          {health ? `Connected · ${health.server}` : "Offline"}
        </span>
      </header>

      {health && (
        <p className="meta">
          API <code>{API_URL}</code> · your device <code>{health.clientIp}</code>
        </p>
      )}
      {error && <p className="error">{error}</p>}

      <form onSubmit={add}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task…" maxLength={200} />
        <button type="submit" disabled={!title.trim()}>Add</button>
      </form>

      <p className="count">{open} open · {tasks.length - open} done</p>

      <ul>
        {tasks.map((t) => (
          <li key={t.id} className={t.done ? "done" : ""}>
            <label>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t)} />
              <span>{t.title}</span>
            </label>
            <button className="remove" onClick={() => remove(t)} aria-label={`Delete ${t.title}`}>×</button>
          </li>
        ))}
        {!tasks.length && <li className="empty">No tasks yet.</li>}
      </ul>
    </main>
  );
}
