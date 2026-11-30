import { Router } from 'express';
import { tasks, nextId } from '../store.js';
const router = Router();

// Add a route for the whole list and a route for one task
router.get('/', (req, res) => {
  res.json(tasks);
});

router.post('/', (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }
  const newTask = {
    id: nextId(),
    title: title.trim(),
    done: false,
    createdAt: new Date().toISOString(),
  };
  tasks.push(newTask);
  res.status(201).location(`${req.baseUrl}/${newTask.id}`).json(newTask);
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const taskWithId = tasks.find((t) => t.id === id);

  if (!taskWithId) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.send(taskWithId);
});

router.patch('/:id', (req, res) => {
  const { title, done } = req.body ?? {};
  const id = Number(req.params.id);
  const taskWithId = tasks.find((t) => t.id === id);

  if (!taskWithId) {
    return res.status(404).json({ error: 'Task not found' });
  }

  if (title !== undefined) taskWithId.title = title.trim();
  if (done !== undefined) taskWithId.done = done;

  res.json(taskWithId);
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  const removedTask = tasks.splice(index, 1);
  res.status(204).end();
});

router.put('/:id', (req, res) => {
  const { title, done } = req.body ?? {};
  const id = Number(req.params.id);
  const index = tasks.findIndex((t) => t.id === id);

  if (title === undefined || done === undefined) {
    return res
      .status(400)
      .json({ error: 'PUT needs every field: title and done' });
  }

  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  tasks[index] = { ...tasks[index], title, done };
  res.json(tasks[index]);
});

export default router;
