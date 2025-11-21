import express from 'express';
import {
    addMedia,
    updateMedia,
    deleteMedia,
    getAllMedia,
    getMediaById,
    getMediaReviews,
    getUpcoming,
} from '../controllers/media.controller';
import protectedRoute from '../middlewares/auth.middleware';
import upload from '../middlewares/multer.middleware';

const router = express.Router();

router.get('/', getAllMedia);

router.get('/upcoming', getUpcoming);

router.get('/:id', getMediaById);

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

router.get('/:id/reviews', getMediaReviews);

export default router;
