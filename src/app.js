const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const userRoutes = require('./routes/users');

dotenv.config();

const app = express();

// app.use(cors({
//     origin: process.env.CLIENT_URL,
//     credentials: true
// }));
app.use(express.json());
app.use(require('cookie-parser')());

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', message: 'Backend is running correctly', timestamp: new Date().toISOString() });
});

const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

module.exports = app;