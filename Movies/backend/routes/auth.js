import express from 'express';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

const router = express.Router();

// REGISTER
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({ name, email, password: hashedPassword });
    await user.save();

    res.status(201).json({ message: 'Account created successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// LOGIN
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'User not found' });

    if (user.isLoggedIn) {
      return res.status(403).json({ message: 'User already logged in elsewhere' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid password' });

    // Set session
    req.session.userId = user._id;
    user.isLoggedIn = true;
    await user.save();

    res.status(200).json({ message: 'Login successful', userId: user._id });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// LOGOUT
router.post('/logout', async (req, res) => {
  try {
    const userId = req.session?.userId; // optional chaining
    if (!userId) return res.status(400).json({ message: 'Not logged in' });

    // reset trạng thái login trong DB
    await User.findByIdAndUpdate(userId, { isLoggedIn: false });

    // destroy session
    req.session.destroy(err => {
      if (err) return res.status(500).json({ message: 'Logout failed' });
      res.clearCookie('connect.sid', { path: '/' }); // thêm path để chắc chắn
      res.status(200).json({ message: 'Logged out successfully' });
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});



export default router;
