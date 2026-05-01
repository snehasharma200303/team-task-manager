require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');

// Initialize database connection
connectDB();

const app = express();

// Middleware stack
app.use(express.json()); // Parses incoming JSON
app.use(cors()); // Enables Cross-Origin Resource Sharing
app.use(helmet()); // Secures HTTP headers
app.use(morgan('dev')); // HTTP request logger for development

// Health Check Route
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'Team Task Manager API is running' });
});

// Primary Routes API Configuration
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));

// Centralized Error Handling Middleware
// Ensure all unknown errors respond cleanly with JSON
app.use((err, req, res, next) => {
    console.error(err.stack);
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode).json({
        message: err.message,
        // Only reveal stack trace in development mode
        stack: process.env.NODE_ENV === 'production' ? '🥞' : err.stack,
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
