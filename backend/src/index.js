import express from 'express';
import 'dotenv/config';
import authRoutes from './routes/authRoutes.js';
import episodeRoutes from './routes/episodeRoutes.js';
import { connectDB } from './lib/mongodb.js';
import { connectCloudinary } from './lib/cloudinary.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/episodes', episodeRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    connectDB();
    connectCloudinary();
});
