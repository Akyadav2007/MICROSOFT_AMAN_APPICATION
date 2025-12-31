const express = require('express');
const path = require('path');
const crypto = require('crypto');
const app = express();
const port = 3000;

app.use(express.json());

// Serve static frontend files from project root
app.use(express.static(path.join(__dirname)));

// Serve index.html at root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// In-memory storage for assignments
let assignments = [];

// In-memory storage for registered users
// Each user: { email, salt, hash }
let users = [];

// Enable CORS for local testing (optional)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

// Get all assignments
app.get('/api/assignments', (req, res) => {
  res.json(assignments);
});

// Add a new assignment
app.post('/api/assignments', (req, res) => {
  const { name, dueDate } = req.body;
  if (!name || !dueDate) {
    return res.status(400).json({ error: 'Missing name or dueDate' });
  }
  assignments.push({ name, dueDate });
  res.status(201).json({ message: 'Assignment added' });
});

app.listen(port, () => {
  console.log(`Backend server running at http://localhost:${port}`);
});

// Register a new user (email + password)
app.post('/api/register', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Missing email or password' });
  }

  // Basic email format check
  const emailLower = String(email).trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailLower)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  // Check if user exists
  if (users.find(u => u.email === emailLower)) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  // Create salt and hash the password using scrypt
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  const hash = derivedKey.toString('hex');

  users.push({ email: emailLower, salt, hash });

  return res.status(201).json({ message: 'User registered' });
});