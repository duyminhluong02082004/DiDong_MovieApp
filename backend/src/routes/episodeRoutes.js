import express from 'express';
import upload from '../middleware/multer.js';
import protectedRoute from '../middleware/auth.middleware.js';
import { addEpisode } from '../controller/episodeController.js';

const router = express.Router();

router.post(
    '/add',
    protectedRoute,
    upload.fields([
        { name: 'image', maxCount: 1 },
        { name: 'video', maxCount: 1 },
    ]),
    addEpisode,
);

export default router;
