require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const { connectDB } = require('./config/db');
const authMiddleware = require('./middleware/auth');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(authMiddleware);

app.use('/', authRoutes);
app.use('/', userRoutes);
app.use('/', postRoutes);

app.get('/', (req, res) => {
  if (!req.user) {
    return res.redirect('/login');
  }
  res.redirect('/posts');
});

connectDB().then(() => {
  app.listen(PORT, () => console.log(`SocialSphere running on http://localhost:${PORT}`));
});
