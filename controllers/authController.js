const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

exports.getRegister = (req, res) => {
  res.render('auth/register', { title: 'Register' });
};

exports.getLogin = (req, res) => {
  res.render('auth/login', { title: 'Login' });
};

exports.postRegister = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('auth/register', { title: 'Register', errors: errors.array() });
    }

    const { fullName, username, email, password, confirmPassword } = req.body;
    if (password !== confirmPassword) {
      return res.status(400).render('auth/register', { title: 'Register', errors: [{ msg: 'Passwords do not match.' }] });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).render('auth/register', { title: 'Register', errors: [{ msg: 'Email or username already exists.' }] });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const profilePicture = req.file ? `/uploads/${req.file.filename}` : '';

    const newUser = await User.create({
      fullName,
      username,
      email,
      password: hashedPassword,
      profilePicture,
    });

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, secure: false });
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.status(500).render('auth/register', { title: 'Register', errors: [{ msg: 'Registration failed.' }] });
  }
};

exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).render('auth/login', { title: 'Login', errors: [{ msg: 'Invalid credentials.' }] });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).render('auth/login', { title: 'Login', errors: [{ msg: 'Invalid credentials.' }] });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, secure: false });
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.status(500).render('auth/login', { title: 'Login', errors: [{ msg: 'Login failed.' }] });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/login');
};
