# SocialSphere

SocialSphere is a modern social media platform built with Node.js, Express, EJS, MongoDB, JWT, and Bootstrap. It includes authentication, profiles, posts with media uploads, likes, comments, follows, notifications, search-style discovery, and a trending feed.

## Features
- User registration and login with JWT authentication
- Profile management with image uploads
- Home feed with posts, likes, comments, and delete options
- Follow and notification system
- Explore and trending pages
- Responsive Bootstrap UI inspired by modern social apps

## Folder Structure
- models/ – Mongoose schemas for users, posts, comments, and notifications
- controllers/ – Business logic for auth, posts, and user flows
- routes/ – API and page routes
- views/ – EJS templates for auth, profile, and post pages
- public/ – CSS and JavaScript assets
- uploads/ – Stored media files

## Installation
1. Clone the project
2. Install dependencies
   ```bash
   npm install
   ```
3. Make sure MongoDB is running locally
4. Create a .env file with the values shown below
5. Start the server
   ```bash
   npm run dev
   ```

## Environment Variables
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/socialsphere
JWT_SECRET=socialsphere-super-secret-key
```

## Usage
- Register at /register
- Login at /login
- Explore the home feed, profile page, notifications, and trending page

## Screenshots
- Placeholder: add screenshot images here
