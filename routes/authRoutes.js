const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const upload = require('../config/upload');
const authController = require('../controllers/authController');

router.get('/register', authController.getRegister);
router.get('/login', authController.getLogin);
router.get('/logout', authController.logout);
router.post(
  '/register',
  upload.single('profilePicture'),
  [
    body('fullName').trim().isLength({ min: 2 }).withMessage('Full name must be at least 2 characters.'),
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters.'),
    body('email').isEmail().withMessage('Please provide a valid email.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  ],
  authController.postRegister
);
router.post('/login', authController.postLogin);

module.exports = router;
