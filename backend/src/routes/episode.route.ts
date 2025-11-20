import express from 'express';
import { addEpisode, getAllEpisodes, getEpisodeById, updateEpisode, deleteEpisode } from '../controllers/episode.controller';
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

router.get('/', getAllEpisodes);

router.get('/:id', getEpisodeById);

router.put(
    '/:id',
    protectedRoute,
    upload.fields([
        { name: 'thumbnail', maxCount: 1 },
        { name: 'video', maxCount: 1 },
        { name: 'subtitle', maxCount: 1 },
    ]),
    updateEpisode,
);

router.delete('/:id', protectedRoute, deleteEpisode);

export default router;
