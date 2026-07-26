const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const Notification = require('../models/Notification');

exports.getHomeFeed = async (req, res) => {
  try {
    const posts = await Post.find().populate('user').populate({ path: 'comments', populate: { path: 'user' } }).sort({ createdAt: -1 }).lean();
    const suggestedUsers = await User.find({ _id: { $ne: req.user?.id } }).limit(5).lean();
    res.render('posts/home', { title: 'Home', posts, suggestedUsers });
  } catch (error) {
    console.error(error);
    res.status(500).send('Feed load failed');
  }
};

exports.createPost = async (req, res) => {
  try {
    const { text, hashtags } = req.body;
    const hashtagsArray = hashtags ? hashtags.split(',').map((tag) => tag.trim()).filter(Boolean) : [];
    const post = await Post.create({
      user: req.user.id,
      text,
      image: req.file && req.file.mimetype.startsWith('image') ? `/uploads/${req.file.filename}` : '',
      video: req.file && req.file.mimetype.startsWith('video') ? `/uploads/${req.file.filename}` : '',
      hashtags: hashtagsArray,
    });

    await User.findByIdAndUpdate(req.user.id, { $push: { posts: post._id } });
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.status(500).send('Post creation failed');
  }
};

exports.editPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || post.user.toString() !== req.user.id) return res.redirect('/');
    const { text, hashtags } = req.body;
    post.text = text;
    post.hashtags = hashtags ? hashtags.split(',').map((tag) => tag.trim()).filter(Boolean) : [];
    await post.save();
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.status(500).send('Post edit failed');
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || post.user.toString() !== req.user.id) return res.redirect('/');
    await Comment.deleteMany({ post: post._id });
    await Notification.deleteMany({ post: post._id });
    await Post.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.status(500).send('Post deletion failed');
  }
};

exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.redirect('back');
    const alreadyLiked = post.likes.includes(req.user.id);
    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== req.user.id);
    } else {
      post.likes.push(req.user.id);
      if (post.user.toString() !== req.user.id) {
        await Notification.create({
          user: post.user,
          sender: req.user.id,
          type: 'like',
          post: post._id,
          message: 'liked your post.',
        });
      }
    }
    await post.save();
    res.redirect('back');
  } catch (error) {
    console.error(error);
    res.status(500).send('Like failed');
  }
};

exports.commentOnPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.redirect('back');
    const comment = await Comment.create({ post: post._id, user: req.user.id, text: req.body.text });
    post.comments.push(comment._id);
    await post.save();
    if (post.user.toString() !== req.user.id) {
      await Notification.create({
        user: post.user,
        sender: req.user.id,
        type: 'comment',
        post: post._id,
        message: 'commented on your post.',
      });
    }
    res.redirect('back');
  } catch (error) {
    console.error(error);
    res.status(500).send('Comment failed');
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment || comment.user.toString() !== req.user.id) return res.redirect('back');
    await Comment.findByIdAndDelete(req.params.id);
    await Post.findByIdAndUpdate(comment.post, { $pull: { comments: comment._id } });
    res.redirect('back');
  } catch (error) {
    console.error(error);
    res.status(500).send('Comment deletion failed');
  }
};

exports.getTrending = async (req, res) => {
  try {
    const posts = await Post.find().populate('user').sort({ likes: -1, comments: -1, createdAt: -1 }).lean();
    res.render('posts/trending', { title: 'Trending', posts });
  } catch (error) {
    console.error(error);
    res.status(500).send('Trending failed');
  }
};
