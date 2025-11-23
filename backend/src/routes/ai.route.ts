import express from 'express';
import { sendAIMessage, getMessages, clearMessages } from '../controllers/ai.controller';
import protectedRoute from '../middlewares/auth.middleware';

const router = express.Router();

router.post('/messages', protectedRoute, sendAIMessage);
router.get('/messages', protectedRoute, getMessages);
router.delete('/messages', protectedRoute, clearMessages);

export default router;
