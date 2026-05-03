import express from 'express';
import { register, verifyEmail, login , getMe} from '../controllers/auth.controller.js';
import { registerValidator, validateRequest, loginValidator } from '../validators/auth.validator.js';
import {authMiddleware} from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/register', registerValidator, validateRequest, register);
router.get('/verify-email', verifyEmail);
router.post('/login', loginValidator, validateRequest, login);
router.get('/get-me', authMiddleware, getMe);

export default router;