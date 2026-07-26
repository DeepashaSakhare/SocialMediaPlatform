const express = require('express');
const router = express.Router();
const upload = require('../config/upload');
const postController = require('../controllers/postController');
const { requireAuth } = require('../middleware/auth');

router.get('/posts', requireAuth, postController.getHomeFeed);
router.get('/trending', requireAuth, postController.getTrending);
router.post('/posts', requireAuth, upload.single('media'), postController.createPost);
router.post('/posts/:id/edit', requireAuth, postController.editPost);
router.post('/posts/:id/delete', requireAuth, postController.deletePost);
router.post('/posts/:id/like', requireAuth, postController.likePost);
router.post('/posts/:id/comment', requireAuth, postController.commentOnPost);
router.post('/comments/:id/delete', requireAuth, postController.deleteComment);

module.exports = router;
