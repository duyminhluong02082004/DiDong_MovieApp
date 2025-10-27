import express from 'express';
import { addMedia, updateMedia, deleteMedia, getAllMedia, getMediaById, getMediaReviews } from '../controllers/media.controller';
import protectedRoute from '../middlewares/auth.middleware';
import upload from '../middlewares/multer.middleware';

const router = express.Router();

router.get('/', protectedRoute, getAllMedia);

router.get('/:id', protectedRoute, getMediaById);

router.post(
    '/add',
    protectedRoute,
    upload.fields([
        { name: 'thumbnail', maxCount: 1 },
        { name: 'trailer', maxCount: 1 },
    ]),
    addMedia,
);

router.put(
    '/update/:id',
    protectedRoute,
    upload.fields([
        { name: 'thumbnail', maxCount: 1 },
        { name: 'trailer', maxCount: 1 },
    ]),
    updateMedia,
);

router.delete('/delete/:id', protectedRoute, deleteMedia);

router.get('/:id/reviews', protectedRoute, getMediaReviews);

export default router;
