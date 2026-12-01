import express from 'express';
import { submitContact, getContacts } from '../controllers/contactController.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', submitContact);
router.get('/', protect, requireAdmin, getContacts);

export default router;
