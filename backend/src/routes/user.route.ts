import express from 'express';
import protectedRoute from '../middlewares/auth.middleware';
import upload from '../middlewares/multer.middleware';
import { updateUser } from '../controllers/user.controller';

const router = express.Router();

router.put(
    '/update/:id',
    protectedRoute,
    upload.fields([
        { name: 'image', maxCount: 1 }
    ]),
    updateUser,
);

export default router;