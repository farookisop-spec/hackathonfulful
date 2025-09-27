const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 8001;
const JWT_SECRET = process.env.JWT_SECRET || 'palestine-voice-secret-key';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Static file serving for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// File upload configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads');
    fs.ensureDirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    // Accept images and videos
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images and videos are allowed'));
    }
  }
});

// Data file paths
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');
const COMMENTS_FILE = path.join(DATA_DIR, 'comments.json');
const TAGS_FILE = path.join(DATA_DIR, 'tags.json');

// Ensure data directory and files exist
fs.ensureDirSync(DATA_DIR);

// Initialize data files if they don't exist
const initializeDataFiles = () => {
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeJsonSync(USERS_FILE, []);
  }
  if (!fs.existsSync(POSTS_FILE)) {
    fs.writeJsonSync(POSTS_FILE, []);
  }
  if (!fs.existsSync(COMMENTS_FILE)) {
    fs.writeJsonSync(COMMENTS_FILE, []);
  }
  if (!fs.existsSync(TAGS_FILE)) {
    fs.writeJsonSync(TAGS_FILE, [
      { name: 'Gaza', count: 0 },
      { name: 'WestBank', count: 0 },
      { name: 'Jerusalem', count: 0 },
      { name: 'Ramallah', count: 0 },
      { name: 'Hebron', count: 0 },
      { name: 'Healthcare', count: 0 },
      { name: 'Education', count: 0 },
      { name: 'Community', count: 0 },
      { name: 'Rebuilding', count: 0 },
      { name: 'Hope', count: 0 }
    ]);
  }
};

initializeDataFiles();

// Helper functions for data operations
const readJsonFile = (filePath) => {
  try {
    return fs.readJsonSync(filePath);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
    return [];
  }
};

const writeJsonFile = (filePath, data) => {
  try {
    fs.writeJsonSync(filePath, data, { spaces: 2 });
    return true;
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error);
    return false;
  }
};

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Health check
app.get('/api/', (req, res) => {
  res.json({ message: 'Palestine Voice API is running' });
});

// User registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, displayName } = req.body;
    
    const users = readJsonFile(USERS_FILE);
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === email || u.username === username);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create new user
    const newUser = {
      id: uuidv4(),
      username,
      email,
      displayName: displayName || username,
      password: hashedPassword,
      avatar: null,
      isAnonymous: false,
      joinedDate: new Date().toISOString(),
      postsCount: 0,
      followersCount: 0,
      followingCount: 0
    };

    users.push(newUser);
    writeJsonFile(USERS_FILE, users);

    // Generate JWT token
    const token = jwt.sign(
      { id: newUser.id, username: newUser.username, email: newUser.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        displayName: newUser.displayName,
        avatar: newUser.avatar,
        isAnonymous: newUser.isAnonymous
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// User login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const users = readJsonFile(USERS_FILE);
    const user = users.find(u => u.email === email);
    
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        avatar: user.avatar,
        isAnonymous: user.isAnonymous
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Anonymous session
app.post('/api/auth/anonymous', (req, res) => {
  const anonymousUser = {
    id: uuidv4(),
    username: 'Anonymous_User',
    displayName: 'Anonymous User',
    email: null,
    avatar: null,
    isAnonymous: true
  };

  const token = jwt.sign(anonymousUser, JWT_SECRET, { expiresIn: '1d' });

  res.json({
    message: 'Anonymous session created',
    token,
    user: anonymousUser
  });
});

// Get all posts
app.get('/api/posts', (req, res) => {
  try {
    const posts = readJsonFile(POSTS_FILE);
    const users = readJsonFile(USERS_FILE);
    
    // Join posts with user data
    const postsWithUsers = posts.map(post => {
      const author = users.find(u => u.id === post.authorId) || {
        id: 'anonymous',
        username: 'Anonymous_User',
        displayName: 'Anonymous User',
        avatar: null,
        isAnonymous: true
      };
      
      return {
        ...post,
        author: {
          id: author.id,
          username: author.username,
          displayName: author.displayName,
          avatar: author.avatar,
          isAnonymous: author.isAnonymous
        }
      };
    });

    // Sort by timestamp (newest first)
    postsWithUsers.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    res.json(postsWithUsers);
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new post
app.post('/api/posts', authenticateToken, upload.single('media'), (req, res) => {
  try {
    const { content, tags } = req.body;
    const posts = readJsonFile(POSTS_FILE);
    const allTags = readJsonFile(TAGS_FILE);
    
    // Create new post
    const newPost = {
      id: uuidv4(),
      authorId: req.user.id,
      content,
      timestamp: new Date().toISOString(),
      tags: tags ? JSON.parse(tags) : [],
      media: req.file ? {
        type: req.file.mimetype.startsWith('image/') ? 'image' : 'video',
        url: `/uploads/${req.file.filename}`
      } : null,
      likes: 0,
      comments: 0,
      shares: 0,
      likedBy: []
    };

    posts.push(newPost);
    writeJsonFile(POSTS_FILE, posts);

    // Update tag counts
    if (newPost.tags && newPost.tags.length > 0) {
      newPost.tags.forEach(tag => {
        const existingTag = allTags.find(t => t.name === tag);
        if (existingTag) {
          existingTag.count++;
        } else {
          allTags.push({ name: tag, count: 1 });
        }
      });
      writeJsonFile(TAGS_FILE, allTags);
    }

    // Update user post count
    const users = readJsonFile(USERS_FILE);
    const userIndex = users.findIndex(u => u.id === req.user.id);
    if (userIndex !== -1) {
      users[userIndex].postsCount++;
      writeJsonFile(USERS_FILE, users);
    }

    res.status(201).json(newPost);
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single post
app.get('/api/posts/:id', (req, res) => {
  try {
    const posts = readJsonFile(POSTS_FILE);
    const users = readJsonFile(USERS_FILE);
    const post = posts.find(p => p.id === req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Join with user data
    const author = users.find(u => u.id === post.authorId) || {
      id: 'anonymous',
      username: 'Anonymous_User',
      displayName: 'Anonymous User',
      avatar: null,
      isAnonymous: true
    };
    
    const postWithUser = {
      ...post,
      author: {
        id: author.id,
        username: author.username,
        displayName: author.displayName,
        avatar: author.avatar,
        isAnonymous: author.isAnonymous
      }
    };

    res.json(postWithUser);
  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Like/unlike post
app.post('/api/posts/:id/like', authenticateToken, (req, res) => {
  try {
    const posts = readJsonFile(POSTS_FILE);
    const postIndex = posts.findIndex(p => p.id === req.params.id);
    
    if (postIndex === -1) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const post = posts[postIndex];
    const userLikedIndex = post.likedBy.indexOf(req.user.id);
    
    if (userLikedIndex > -1) {
      // Unlike
      post.likedBy.splice(userLikedIndex, 1);
      post.likes--;
    } else {
      // Like
      post.likedBy.push(req.user.id);
      post.likes++;
    }

    posts[postIndex] = post;
    writeJsonFile(POSTS_FILE, posts);

    res.json({ 
      likes: post.likes, 
      isLiked: post.likedBy.includes(req.user.id) 
    });
  } catch (error) {
    console.error('Error liking post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get comments for a post
app.get('/api/posts/:id/comments', (req, res) => {
  try {
    const comments = readJsonFile(COMMENTS_FILE);
    const users = readJsonFile(USERS_FILE);
    const postComments = comments.filter(c => c.postId === req.params.id);
    
    // Join with user data
    const commentsWithUsers = postComments.map(comment => {
      const author = users.find(u => u.id === comment.authorId) || {
        id: 'anonymous',
        username: 'Anonymous_User',
        displayName: 'Anonymous User',
        avatar: null,
        isAnonymous: true
      };
      
      return {
        ...comment,
        author: {
          id: author.id,
          username: author.username,
          displayName: author.displayName,
          avatar: author.avatar,
          isAnonymous: author.isAnonymous
        }
      };
    });

    // Sort by timestamp (oldest first)
    commentsWithUsers.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    res.json(commentsWithUsers);
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add comment to post
app.post('/api/posts/:id/comments', authenticateToken, (req, res) => {
  try {
    const { content } = req.body;
    const comments = readJsonFile(COMMENTS_FILE);
    const posts = readJsonFile(POSTS_FILE);
    
    // Check if post exists
    const postIndex = posts.findIndex(p => p.id === req.params.id);
    if (postIndex === -1) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Create new comment
    const newComment = {
      id: uuidv4(),
      postId: req.params.id,
      authorId: req.user.id,
      content,
      timestamp: new Date().toISOString(),
      likes: 0
    };

    comments.push(newComment);
    writeJsonFile(COMMENTS_FILE, comments);

    // Update post comment count
    posts[postIndex].comments++;
    writeJsonFile(POSTS_FILE, posts);

    res.status(201).json(newComment);
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get trending tags
app.get('/api/tags', (req, res) => {
  try {
    const tags = readJsonFile(TAGS_FILE);
    // Sort by count (highest first)
    tags.sort((a, b) => b.count - a.count);
    res.json(tags.slice(0, 10)); // Return top 10
  } catch (error) {
    console.error('Error fetching tags:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user profile
app.get('/api/users/:id', (req, res) => {
  try {
    const users = readJsonFile(USERS_FILE);
    const user = users.find(u => u.id === req.params.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Don't return password
    const { password, ...userProfile } = user;
    res.json(userProfile);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large' });
    }
  }
  
  console.error('Server error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Palestine Voice API server running on port ${PORT}`);
});

module.exports = app;