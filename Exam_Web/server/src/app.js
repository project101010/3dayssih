import express from 'express';
import cors from 'cors';
import path from 'path';
import uploadRoutes from './routes/uploadRoutes.js';
import authRoutes from './routes/auth.js';
import classRoutes from './routes/class.js';
import examRoutes from './routes/exam.js';
import courseRoutes from './routes/course.js';

const app = express();

// Core middleware
app.use(express.json());
app.use(cors({}));

// Static files for local uploads
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Routes
app.use('/api', uploadRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/class', classRoutes);
app.use('/api/exam', examRoutes);
app.use('/api/course', courseRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Exam Web Server is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

export default app;
