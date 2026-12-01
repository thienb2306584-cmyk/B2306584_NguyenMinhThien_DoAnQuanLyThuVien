import express from 'express';
import {
  getReaders,
  updateReader,
  toggleReaderStatus,
  deleteReader
} from '../controllers/readerController.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, requireAdmin, getReaders);
router.put('/:id', protect, requireAdmin, updateReader);
router.patch('/:id/toggle', protect, requireAdmin, toggleReaderStatus);
router.delete('/:id', protect, requireAdmin, deleteReader);

export default router;
