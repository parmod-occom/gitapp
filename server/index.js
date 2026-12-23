import "dotenv/config";
import express from "express";
import cors from "cors";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HOST = process.env.HOST || "0.0.0.0";
const PORT = Number(process.env.PORT || 3001);
const ORIGINS = (process.env.CORS_ORIGIN || "http://10.10.12.165:5173").split(",").map((o) => o.trim());
const DATA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "data.json");

// ---- Storage: a JSON file, so tasks survive restarts ----
function load() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return [
      { id: crypto.randomUUID(), title: "Open this page on another device", done: false, createdAt: Date.now() },
      { id: crypto.randomUUID(), title: "Add a task there and watch it appear here", done: false, createdAt: Date.now() },
    ];
  }
}
let tasks = load();
const save = () => fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));

// ---- App ----
const app = express();
app.use(cors({ origin: ORIGINS }));
app.use(express.json());
app.use((req, _res, next) => {
  console.log(`${new Date().toLocaleTimeString()} ${req.ip} ${req.method} ${req.url}`);
  next();
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true, server: os.hostname(), clientIp: req.ip.replace(/^::ffff:/, ""), time: new Date().toISOString() });
});

app.get("/api/tasks", (_req, res) => res.json(tasks));

app.post("/api/tasks", (req, res) => {
  const title = String(req.body?.title || "").trim().slice(0, 200);
  if (!title) return res.status(400).json({ error: "Title is required" });
  const task = { id: crypto.randomUUID(), title, done: false, createdAt: Date.now() };
  tasks.push(task);
  save();
  res.status(201).json(task);
});

app.patch("/api/tasks/:id", (req, res) => {
  const task = tasks.find((t) => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });
  if (typeof req.body?.done === "boolean") task.done = req.body.done;
  save();
  res.json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
  const before = tasks.length;
  tasks = tasks.filter((t) => t.id !== req.params.id);
  if (tasks.length === before) return res.status(404).json({ error: "Task not found" });
  save();
  res.status(204).end();
});

// Serve the production build (npm run build) from the same server, if present
const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
if (fs.existsSync(path.join(DIST, "index.html"))) {
  app.use(express.static(DIST));
  app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(DIST, "index.html")));
}

app.listen(PORT, HOST, () => {
  console.log(`API listening on ${HOST}:${PORT}`);
  for (const nets of Object.values(os.networkInterfaces())) {
    for (const net of nets || []) {
      if (net.family === "IPv4" && !net.internal) console.log(`  reachable at http://${net.address}:${PORT}`);
    }
  }
  console.log(`CORS allowed origins: ${ORIGINS.join(", ")}`);
});
