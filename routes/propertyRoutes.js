import express from 'express';
import {
  getHomepage,
  getProperties,
  getPropertyById,
  submitInquiry,
  getFavorites,
  toggleFavorite,
} from '../controllers/propertyController.js';

const router = express.Router();

router.get('/', getHomepage);
router.get('/properties', getProperties);
router.get('/properties/:id', getPropertyById);
router.post('/properties/inquiry', submitInquiry);
router.get('/favorites', getFavorites);
router.post('/favorites/toggle', toggleFavorite);

export default router;
