import express from 'express';
import {
  getCommentsByBook,
  createComment,
  deleteComment
} from '../controllers/commentController.js';
import { protect, requireReader } from '../middleware/auth.js';

const router = express.Router();

router.get('/book/:bookId', getCommentsByBook);
router.post('/book/:bookId', protect, requireReader, createComment);
router.delete('/:id', protect, deleteComment);

export default router;
