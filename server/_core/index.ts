import express, { Request, Response } from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Math Snail backend is running' });
});

// Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'Math Snail API Server' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
