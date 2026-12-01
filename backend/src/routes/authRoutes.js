import express from 'express';
import {
  registerReader,
  login,
  getMe,
  updateProfile,
  changePassword
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.post('/register', registerReader);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, upload.single('HinhAnh'), updateProfile);
router.put('/change-password', protect, changePassword);

export default router;
