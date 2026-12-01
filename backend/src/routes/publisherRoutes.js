import express from 'express';
import {
  getPublishers,
  createPublisher,
  updatePublisher,
  deletePublisher
} from '../controllers/publisherController.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getPublishers);
router.post('/', protect, requireAdmin, createPublisher);
router.put('/:id', protect, requireAdmin, updatePublisher);
router.delete('/:id', protect, requireAdmin, deletePublisher);

export default router;
