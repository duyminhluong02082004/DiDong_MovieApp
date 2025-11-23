import express from 'express';
import { register, login, checkAuth, resetPassword } from '../controllers/auth.controller';
import protectedRoute from '../middlewares/auth.middleware';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/reset-password', resetPassword);
router.get('/check-auth', protectedRoute, checkAuth);

export default router;
