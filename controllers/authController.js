import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { getMongoStatus } from '../config/db.js';

// Pre-seeded in-memory demo accounts for testing without MongoDB
export const demoUsers = [
  {
    id: 'user-demo-1',
    name: 'Aarav Sharma',
    email: 'tenant@nestify.com',
    passwordHash: bcrypt.hashSync('password123', 10),
    role: 'tenant',
    phone: '+91 98765 12345',
    city: 'Kanpur',
  },
  {
    id: 'user-demo-2',
    name: 'Vikram Malhotra',
    email: 'owner@nestify.com',
    passwordHash: bcrypt.hashSync('password123', 10),
    role: 'owner',
    phone: '+91 98111 22334',
    city: 'Delhi',
  },
];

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

    // Check demo users if not found or Mongo offline
    if (!matchedUser) {
      const demoUser = demoUsers.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
      if (demoUser) {
        const matches = await bcrypt.compare(password, demoUser.passwordHash);
        if (matches) {
          matchedUser = {
            id: demoUser.id,
            name: demoUser.name,
            email: demoUser.email,
            role: demoUser.role,
            phone: demoUser.phone,
            city: demoUser.city,
          };
        }
      }
    }

    if (!matchedUser) {
      return res.render('pages/login', {
        title: 'Sign In to Nestify',
        error: 'Invalid email or password. Hint: Try tenant@nestify.com with password: password123',
        email,
        activeNav: 'login',
      });
    }

    // Store in session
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
      // In-memory registration
      const existing = demoUsers.find(u => u.email === cleanEmail);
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
      const newDemoUser = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: cleanEmail,
        passwordHash,
        role: role || 'tenant',
        phone: phone || '',
        city: city || '',
      };
      demoUsers.push(newDemoUser);

      req.session.user = {
        id: newDemoUser.id,
        name: newDemoUser.name,
        email: newDemoUser.email,
        role: newDemoUser.role,
        phone: newDemoUser.phone,
        city: newDemoUser.city,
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
      title: 'Create an Account - LeaseStay',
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
