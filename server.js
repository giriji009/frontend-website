const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'pages', 'index.html'));
});

app.get('/about', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'pages', 'about.html'));
});

app.get('/services', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'pages', 'services.html'));
});

app.get('/blog', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'pages', 'blog.html'));
});

app.get('/contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'pages', 'contact.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'pages', 'login.html'));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'pages', 'signup.html'));
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    if (email === 'admin@zentella.com' && password === 'admin123') {
        res.json({ 
            success: true, 
            message: 'Login successful',
            user: { email: email, name: 'Admin User' }
        });
    } else if (email === 'user@zentella.com' && password === 'user123') {
        res.json({ 
            success: true, 
            message: 'Login successful',
            user: { email: email, name: 'Regular User' }
        });
    } else {
        res.status(401).json({ 
            success: false, 
            message: 'Invalid email or password' 
        });
    }
});

app.post('/api/signup', (req, res) => {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'All fields are required' 
        });
    }
    
    if (email === 'admin@zentella.com' || email === 'user@zentella.com') {
        return res.status(400).json({ 
            success: false, 
            message: 'Email already exists' 
        });
    }
    
    res.json({ 
        success: true, 
        message: 'Account created successfully',
        user: { email: email, name: name }
    });
});

app.get('/api/user', (req, res) => {
    res.json({ message: 'Check localStorage for user data' });
});

app.post('/api/logout', (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

app.use('*', (req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'views', 'pages', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});