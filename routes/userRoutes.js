const express = require('express');
const router = express.Router();
const upload = require('../config/upload');
const userController = require('../controllers/userController');
const { requireAuth } = require('../middleware/auth');

router.get('/profile', requireAuth, userController.getProfile);
router.post('/profile', requireAuth, upload.fields([{ name: 'profilePicture', maxCount: 1 }, { name: 'coverImage', maxCount: 1 }]), userController.updateProfile);
router.get('/explore', requireAuth, userController.getExplore);
router.get('/search', requireAuth, userController.searchUsers);
router.get('/notifications', requireAuth, userController.getNotifications);
router.post('/follow/:id', requireAuth, userController.followUser);
router.post('/unfollow/:id', requireAuth, userController.unfollowUser);

module.exports = router;
