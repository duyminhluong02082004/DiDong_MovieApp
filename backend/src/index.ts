import express, { Request, NextFunction, Response } from 'express';
import 'dotenv/config';
import { connectDB } from './libs/mongodb';
import { connectCloudinary } from './libs/cloudinary';
import authRoute from './routes/auth.route';
import episodeRoute from './routes/episode.route';
import mediaRoute from './routes/media.route';

const app = express();
const PORT = process.env['PORT'] || 3000;

app.use(express.json());
app.use('/api/auth', authRoute);
app.use('/api/medias', mediaRoute);
app.use('/api/episodes', episodeRoute);

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    res.status(500).json({ message: err.message || 'Server Error' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    connectDB();
    connectCloudinary();
});
