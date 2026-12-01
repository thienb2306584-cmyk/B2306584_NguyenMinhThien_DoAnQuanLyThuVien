import express from 'express';
import {
  createBorrowRequest,
  getMyBorrows,
  cancelMyBorrow,
  requestRenewal,
  getAllBorrows,
  approveBorrow,
  rejectBorrow,
  handleRenewal,
  confirmReturn,
  markFinePaid
} from '../controllers/borrowController.js';
import { protect, requireAdmin, requireReader } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, requireReader, createBorrowRequest);
router.get('/my', protect, requireReader, getMyBorrows);
router.patch('/:id/cancel', protect, requireReader, cancelMyBorrow);
router.patch('/:id/renew', protect, requireReader, requestRenewal);

router.get('/', protect, requireAdmin, getAllBorrows);
router.patch('/:id/approve', protect, requireAdmin, approveBorrow);
router.patch('/:id/reject', protect, requireAdmin, rejectBorrow);
router.patch('/:id/handle-renewal', protect, requireAdmin, handleRenewal);
router.patch('/:id/return', protect, requireAdmin, confirmReturn);
router.patch('/:id/pay-fine', protect, requireAdmin, markFinePaid);

export default router;
