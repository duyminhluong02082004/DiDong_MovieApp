import express from 'express';
import { addEpisode, getAllEpisodes, getEpisodeById } from '../controllers/episode.controller';
import protectedRoute from '../middlewares/auth.middleware';
import upload from '../middlewares/multer.middleware';

const router = express.Router();

router.post(
    '/add',
    protectedRoute,
    upload.fields([
        { name: 'thumbnail', maxCount: 1 },
        { name: 'video', maxCount: 1 },
    ]),
    addEpisode,
);

router.get('/', protectedRoute, getAllEpisodes);

router.get('/:id', protectedRoute, getEpisodeById);

export default router;
