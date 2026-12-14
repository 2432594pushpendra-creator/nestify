import express from 'express';
import path from 'path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'url';
import session from 'express-session';
import dotenv from 'dotenv';
import { connectDB, getMongoStatus } from './config/db.js';
import propertyRoutes from './routes/propertyRoutes.js';
import authRoutes from './routes/authRoutes.js';
import pageRoutes from './routes/pageRoutes.js';
import { getNotFound } from './controllers/pageController.js';
import { sampleProperties } from './data/sampleProperties.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const sessionSecret = process.env.SESSION_SECRET || (process.env.NODE_ENV === 'production' ? '' : randomBytes(32).toString('hex'));

if (!sessionSecret) {
  throw new Error('SESSION_SECRET must be set to a unique, secure value in production.');
}

// Connect to MongoDB (non-blocking with in-memory fallback)
connectDB();

// Template Engine (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Body parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session Configuration
app.use(
  session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: true,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      httpOnly: true,
    },
  })
);

// Global Template Locals
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.favorites = req.session.favorites || [];
  res.locals.favoritesCount = (req.session.favorites && req.session.favorites.length) || 0;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash; // Single use flash

  res.locals.mongoStatus = getMongoStatus();
  res.locals.currentYear = new Date().getFullYear();

  // Helper currency formatter
  res.locals.formatINR = (num) => {
    if (typeof num !== 'number') num = Number(num) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  };

  next();
});

// JSON API Route for client-side search & filtering
app.get('/api/properties', (req, res) => {
  const { city, search } = req.query;
  let results = [...sampleProperties];
  if (city && city !== 'All Cities') {
    results = results.filter(p => p.city.toLowerCase() === city.toLowerCase());
  }
  if (search) {
    const s = search.toLowerCase();
    results = results.filter(p => p.title.toLowerCase().includes(s) || p.city.toLowerCase().includes(s));
  }
  res.json(results);
});

app.get('/api/status', (req, res) => {
  res.json(getMongoStatus());
});

// Main Web Routes
app.use('/', propertyRoutes);
app.use('/', authRoutes);
app.use('/', pageRoutes);

// 404 Error Handler
app.use(getNotFound);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Nestify Server Error]:', err);
  res.status(500).render('pages/404', {
    title: '500 Server Error - Nestify',
    message: 'An internal server error occurred. Please try again in a few moments.',
    activeNav: '',
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(`🏡 Nestify Rental Website is Live!`);
  console.log(`🔗 Local Address: http://localhost:${PORT}`);
  console.log(`⚡ Mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(`====================================================`);
});

export default app;
