import express from 'express';
import protectedRoute from '../middlewares/auth.middleware';
import { addSeason, getSeasons, getSeasonById, updateSeason, deleteSeason } from '../controllers/season.controller';

const router = express.Router();

router.post('/add', protectedRoute, addSeason);
router.get('/', getSeasons);
router.get('/:id', getSeasonById);
router.put('/:id', protectedRoute, updateSeason);
router.delete('/:id', protectedRoute, deleteSeason);

export default router;
