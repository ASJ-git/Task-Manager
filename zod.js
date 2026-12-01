// how to use zod

import { Router } from 'express';
import { nextId, tasks } from '../store.js';
import { z } from 'zod';
const router = Router();

// Why a title cannot be stored, or null when it can.
const Task = z
  .object({ title: z.string().trim().min(1).max(100), done: z.boolean() })
  .strict();
const ChangeTask = Task.partial();
const NewTask = Task.partial({ done: true });

router.get('/', (req, res) => {
  res.json(tasks);
});

router.get('/:id', (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

router.post('/', (req, res) => {
  const result = NewTask.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: z.flattenError(result.error) });
  }
  const task = {
    id: nextId(),
    title: result.data.title,
    done: result.data.done ?? false,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  res.status(201).location(`/api/tasks/${task.id}`).json(task);
});

router.patch('/:id', (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  const result = ChangeTask.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: z.flattenError(result.error) });
  }
  const { title, done } = result.data;
  if (title !== undefined) task.title = title;
  if (done !== undefined) task.done = done;
  res.json(task);
});

router.put('/:id', (req, res) => {
  const index = tasks.findIndex((t) => t.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  const result = NewTask.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: z.flattenError(result.error) });
  }
  const { title, done } = result.data;
  const { id, createdAt } = tasks[index];
  tasks[index] = { id, title, done, createdAt };
  res.json(tasks[index]);
});

router.delete('/:id', (req, res) => {
  const index = tasks.findIndex((t) => t.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  tasks.splice(index, 1);
  res.status(204).end();
});

export default router;
