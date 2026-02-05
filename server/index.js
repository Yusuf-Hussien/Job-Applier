const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const automator = require('./automator');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure upload dir exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Multer Storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Always save as cv.pdf (or keep ext) to simplify overwriting
        cb(null, 'cv' + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// In-memory config (persist to file in real app if needed, or just keep in memory for session)
let userConfig = {
    name: '',
    email: '',
    phone: '',
    cvPath: ''
};

// Load Links
const linksPath = path.join(__dirname, '../links.json');
let links = [];
if (fs.existsSync(linksPath)) {
    links = JSON.parse(fs.readFileSync(linksPath, 'utf8'));
}

// -- Routes --

// Get Links
app.get('/api/links', (req, res) => {
    res.json(links);
});

// Update Config
app.post('/api/config', (req, res) => {
    const { name, email, phone, cvPath } = req.body;
    userConfig = { ...userConfig, name, email, phone, cvPath };
    console.log('Config updated:', userConfig);
    res.json({ success: true, config: userConfig });
});

// Upload CV
app.post('/api/upload', upload.single('cv'), (req, res) => {
    if (req.file) {
        userConfig.cvPath = req.file.path; // Absolute path from multer
        console.log('CV Uploaded and path set to:', userConfig.cvPath);
        res.json({ success: true, path: userConfig.cvPath });
    } else {
        res.status(400).json({ success: false, message: 'No file uploaded' });
    }
});

// Run Automation (Bulk)
app.post('/api/run/bulk', async (req, res) => {
    try {
        // Run in background, don't await fully
        automator.runBulk(links, userConfig);
        res.json({ success: true, message: 'Bulk automation started' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Run Automation (Single)
app.post('/api/run/single', async (req, res) => {
    const { url } = req.body;
    try {
        await automator.openSingle(url, userConfig);
        res.json({ success: true, message: 'Opened ' + url });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
