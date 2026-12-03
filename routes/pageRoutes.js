import express from 'express';
import { getContact, postContact } from '../controllers/pageController.js';

const router = express.Router();

router.get('/contact', getContact);
router.post('/contact', postContact);

export default router;
