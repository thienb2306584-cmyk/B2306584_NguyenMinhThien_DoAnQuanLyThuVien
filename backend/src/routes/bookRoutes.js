import express from 'express';
import {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  toggleBookStatus,
  deleteBook,
  exportBooksExcel
} from '../controllers/bookController.js';
import { protect, optionalAuth, requireAdmin } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/', optionalAuth, getBooks);
router.get('/export/excel', protect, requireAdmin, exportBooksExcel);
router.get('/:id', optionalAuth, getBookById);
router.post('/', protect, requireAdmin, upload.single('HinhAnh'), createBook);
router.put('/:id', protect, requireAdmin, upload.single('HinhAnh'), updateBook);
router.patch('/:id/toggle', protect, requireAdmin, toggleBookStatus);
router.delete('/:id', protect, requireAdmin, deleteBook);

export default router;
