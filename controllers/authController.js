import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { getMongoStatus } from '../config/db.js';

const memoryUsers = [];

export const getLogin = (req, res) => {
  if (req.session.user) {
    return res.redirect('/properties');
  }
  res.render('pages/login', {
    title: 'Sign In to Nestify',
    error: null,
    email: '',
    activeNav: 'login',
  });
};

export const postLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.render('pages/login', {
      title: 'Sign In to Nestify',
      error: 'Please enter both your email address and password.',
      email: email || '',
      activeNav: 'login',
    });
  }

  const mongoStatus = getMongoStatus();

  try {
    let matchedUser = null;
    let isPasswordCorrect = false;

    if (mongoStatus.connected) {
      const user = await User.findOne({ email: email.toLowerCase().trim() });
      if (user) {
        isPasswordCorrect = await user.comparePassword(password);
        if (isPasswordCorrect) {
          matchedUser = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            city: user.city,
          };
        }
      }
    }

    if (!matchedUser) {
      const memoryUser = memoryUsers.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
      if (memoryUser) {
        const matches = await bcrypt.compare(password, memoryUser.passwordHash);
        if (matches) {
          matchedUser = {
            id: memoryUser.id,
            name: memoryUser.name,
            email: memoryUser.email,
            role: memoryUser.role,
            phone: memoryUser.phone,
            city: memoryUser.city,
          };
        }
      }
    }

    if (!matchedUser) {
      return res.render('pages/login', {
        title: 'Sign In to Nestify',
        error: 'Invalid email or password.',
        email,
        activeNav: 'login',
      });
    }

    req.session.user = matchedUser;
    req.session.flash = {
      type: 'success',
      message: `Welcome back, ${matchedUser.name}! You are logged in as a ${matchedUser.role}.`,
    };

    res.redirect('/properties');
  } catch (error) {
    console.error('Login error:', error);
    res.render('pages/login', {
      title: 'Sign In to Nestify',
      error: 'An unexpected error occurred during login. Please try again.',
      email,
      activeNav: 'login',
    });
  }
};

export const getSignup = (req, res) => {
  if (req.session.user) {
    return res.redirect('/properties');
  }
  res.render('pages/signup', {
    title: 'Create an Account - Nestify',
    error: null,
    formData: {},
    activeNav: 'signup',
  });
};

export const postSignup = async (req, res) => {
  const { name, email, password, confirmPassword, role, phone, city } = req.body;

  if (!name || !email || !password || !confirmPassword) {
    return res.render('pages/signup', {
      title: 'Create an Account - Nestify',
      error: 'Please fill in all mandatory fields.',
      formData: req.body,
      activeNav: 'signup',
    });
  }

  if (password.length < 6) {
    return res.render('pages/signup', {
      title: 'Create an Account - Nestify',
      error: 'Password must be at least 6 characters long.',
      formData: req.body,
      activeNav: 'signup',
    });
  }

  if (password !== confirmPassword) {
    return res.render('pages/signup', {
      title: 'Create an Account - Nestify',
      error: 'Passwords do not match.',
      formData: req.body,
      activeNav: 'signup',
    });
  }

  const mongoStatus = getMongoStatus();

  try {
    const cleanEmail = email.toLowerCase().trim();

    if (mongoStatus.connected) {
      const existingUser = await User.findOne({ email: cleanEmail });
      if (existingUser) {
        return res.render('pages/signup', {
          title: 'Create an Account - Nestify',
          error: 'An account with this email address already exists. Please log in.',
          formData: req.body,
          activeNav: 'signup',
        });
      }

      const newUser = await User.create({
        name: name.trim(),
        email: cleanEmail,
        password,
        role: role || 'tenant',
        phone: phone || '',
        city: city || '',
      });

      req.session.user = {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        city: newUser.city,
      };
    } else {
      const existing = memoryUsers.find(u => u.email === cleanEmail);
      if (existing) {
        return res.render('pages/signup', {
          title: 'Create an Account - Nestify',
          error: 'An account with this email address already exists.',
          formData: req.body,
          activeNav: 'signup',
        });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);
      const newMemoryUser = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: cleanEmail,
        passwordHash,
        role: role || 'tenant',
        phone: phone || '',
        city: city || '',
      };
      memoryUsers.push(newMemoryUser);

      req.session.user = {
        id: newMemoryUser.id,
        name: newMemoryUser.name,
        email: newMemoryUser.email,
        role: newMemoryUser.role,
        phone: newMemoryUser.phone,
        city: newMemoryUser.city,
      };
    }

    req.session.flash = {
      type: 'success',
      message: `Account created successfully! Welcome to Nestify, ${name}.`,
    };

    res.redirect('/properties');
  } catch (error) {
    console.error('Signup error:', error);
    res.render('pages/signup', {
      title: 'Create an Account - Nestify',
      error: error.message || 'Unable to register account. Please try again.',
      formData: req.body,
      activeNav: 'signup',
    });
  }
};

export const logout = (req, res) => {
  req.session.destroy(err => {
    if (err) console.error('Logout error:', err);
    res.redirect('/');
  });
};
