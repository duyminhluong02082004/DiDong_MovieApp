import express from 'express';
import protectedRoute from '../middlewares/auth.middleware';
import { addSeason } from '../controllers/season.controller';

const router = express.Router();

router.post('/add', protectedRoute, addSeason);

export default router;
