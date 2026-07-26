const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const bcrypt = require('bcryptjs');

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).lean();
    const posts = await Post.find({ user: user._id }).sort({ createdAt: -1 }).lean();
    res.render('profile/profile', { title: 'Profile', user, posts, profileUser: user, isOwner: true });
  } catch (error) {
    console.error(error);
    res.status(500).send('Profile load failed');
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const updates = {};
    if (req.body.fullName) updates.fullName = req.body.fullName;
    if (req.body.username) updates.username = req.body.username;
    if (req.body.bio) updates.bio = req.body.bio;
    if (req.body.email) updates.email = req.body.email;
    if (req.files && req.files.profilePicture) {
      updates.profilePicture = `/uploads/${req.files.profilePicture[0].filename}`;
    }
    if (req.files && req.files.coverImage) {
      updates.coverImage = `/uploads/${req.files.coverImage[0].filename}`;
    }

    await User.findByIdAndUpdate(req.user.id, updates, { new: true });
    res.redirect('/profile');
  } catch (error) {
    console.error(error);
    res.status(500).send('Profile update failed');
  }
};

exports.getExplore = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user?.id } }).lean();
    res.render('posts/explore', { title: 'Explore', users });
  } catch (error) {
    console.error(error);
    res.status(500).send('Explore failed');
  }
};

exports.searchUsers = async (req, res) => {
  try {
    const query = req.query.q || '';
    const users = query
      ? await User.find({
          $and: [{ _id: { $ne: req.user?.id } }, { $or: [{ username: { $regex: query, $options: 'i' } }, { fullName: { $regex: query, $options: 'i' } }] }],
        }).lean()
      : [];
    res.render('posts/search', { title: 'Search', users, query });
  } catch (error) {
    console.error(error);
    res.status(500).send('Search failed');
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).populate('sender').sort({ createdAt: -1 }).lean();
    await Notification.updateMany({ user: req.user.id, isRead: false }, { isRead: true });
    res.render('profile/notifications', { title: 'Notifications', notifications });
  } catch (error) {
    console.error(error);
    res.status(500).send('Notifications failed');
  }
};

exports.followUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    if (targetId === req.user.id) return res.redirect('back');
    const targetUser = await User.findById(targetId);
    const currentUser = await User.findById(req.user.id);
    if (!targetUser || currentUser.following.includes(targetId)) return res.redirect('back');

    currentUser.following.push(targetId);
    targetUser.followers.push(req.user.id);
    await currentUser.save();
    await targetUser.save();

    await Notification.create({
      user: targetId,
      sender: req.user.id,
      type: 'follow',
      message: `${currentUser.username} started following you.`,
    });

    res.redirect('back');
  } catch (error) {
    console.error(error);
    res.status(500).send('Follow failed');
  }
};

exports.unfollowUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    const targetUser = await User.findById(targetId);
    const currentUser = await User.findById(req.user.id);
    currentUser.following = currentUser.following.filter((id) => id.toString() !== targetId);
    targetUser.followers = targetUser.followers.filter((id) => id.toString() !== req.user.id);
    await currentUser.save();
    await targetUser.save();
    res.redirect('back');
  } catch (error) {
    console.error(error);
    res.status(500).send('Unfollow failed');
  }
};
