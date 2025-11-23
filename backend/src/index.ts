import express from 'express';
import 'dotenv/config';
import { connectDB } from './libs/mongodb';
import { connectCloudinary } from './libs/cloudinary';
import authRoute from './routes/auth.route';
import episodeRoute from './routes/episode.route';
import mediaRoute from './routes/media.route';
import seasonRoute from './routes/season.route';
import userRoute from './routes/user.route';
import mediaCommentRoute from './routes/mediaComment.route';
import mediaLikeRoute from './routes/mediaLike.route';
import notificationRoute from './routes/notification.route';
import aiRoute from './routes/ai.route';
import cors from 'cors';
import { formatResponse } from './middlewares/formatResponse.middleware';
import { errorHandler } from './middlewares/error.middleware';

const app = express();
const PORT = process.env['PORT'] || 3000;

app.use(express.json());
app.use(cors());
app.use(formatResponse);

app.use('/api/auth', authRoute);
app.use('/api/users', userRoute);
app.use('/api/medias', mediaRoute);
app.use('/api/seasons', seasonRoute);
app.use('/api/episodes', episodeRoute);
app.use('/api/media-comments', mediaCommentRoute);
app.use('/api/media-likes', mediaLikeRoute);
app.use('/api/notifications', notificationRoute);
app.use('/api/ai', aiRoute);

app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    connectDB();
    connectCloudinary();
});
