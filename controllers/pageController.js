import { getMongoStatus } from '../config/db.js';

export const getContact = (req, res) => {
  res.render('pages/contact', {
    title: 'Contact Us - Nestify Support & Corporate Office',
    success: null,
    error: null,
    activeNav: 'contact',
  });
};

export const postContact = (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.render('pages/contact', {
      title: 'Contact Us - Nestify Support & Corporate Office',
      error: 'Please fill in your name, email, and message.',
      success: null,
      activeNav: 'contact',
    });
  }

  res.render('pages/contact', {
    title: 'Contact Us - Nestify Support & Corporate Office',
    success: `Thank you, ${name}! Your inquiry regarding "${subject || 'General Assistance'}" has been received. Our support team will get in touch at ${email} shortly.`,
    error: null,
    activeNav: 'contact',
  });
};

export const getNotFound = (req, res) => {
  res.status(404).render('pages/404', {
    title: 'Page Not Found - Nestify (404)',
    message: 'The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.',
    activeNav: '',
  });
};
