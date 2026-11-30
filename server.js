import express from 'express';
import taskRoutes from './routes/tasks.js';

const app = express();
app.use(express.json());

// Mount the tasks router at its URL here
app.use('/api/tasks', taskRoutes);
// Errors from the routes end here. A body that is not valid JSON is the
// client's mistake (400); anything else is ours (500).
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(3000, () => {
  console.log('Task tracker API on port 3000');
});
