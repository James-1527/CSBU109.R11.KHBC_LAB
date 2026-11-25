const express = require('express');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');
const app = express();
const PORT = 5001;
app.use(cors());
// Absolute path to the uploads folder; create it if it is missing
const UPLOAD_DIR = path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
// Serve /uploads as static files so the client can view them by URL
app.use('/uploads', express.static(UPLOAD_DIR));
// Where and under which name Multer saves each file
const storage = multer.diskStorage({
 destination: (req, file, cb) => {
 cb(null, UPLOAD_DIR);
 },
 filename: (req, file, cb) => {
 const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
 cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
 }
});
// Only accept JPG / PNG / WEBP images
const fileFilter = (req, file, cb) => {
 const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
 if (allowedTypes.includes(file.mimetype)) {
 cb(null, true);
 } else {
 const error = new Error('Only image files are accepted (JPG, PNG, WEBP)!');
 error.status = 400;
 cb(error, false);
 }
};
const upload = multer({
 storage: storage,
 limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB max
 fileFilter: fileFilter
});
// Accept a single file sent in the form field named 'avatar'
app.post('/api/v1/upload-avatar', upload.single('avatar'), (req, res) => {
 if (!req.file) {
 return res.status(400).json({ success: false, message: 'Please choose an image file!' });
 }
 // Build the public URL from the current host, e.g. http://localhost:5001
 const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
 res.json({
    success: true,
    message: 'Image uploaded successfully',
    fileInfo: {
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype,
        url: fileUrl
    }
 });
});
// GET /api/v1/files - list all files in uploads folder
app.get('/api/v1/files', (req, res) => {
 fs.readdir(UPLOAD_DIR, (err, files) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Failed to read files' });
    }

    const fileList = files.map(filename => {
      const filepath = path.join(UPLOAD_DIR, filename);
      const stat = fs.statSync(filepath);
      return {
        name: filename,
        size: stat.size,
        viewUrl: `${req.protocol}://${req.get('host')}/uploads/${filename}`,
        downloadUrl: `${req.protocol}://${req.get('host')}/api/v1/download/${filename}`
      };
    });

    res.json({ success: true, count: fileList.length, data: fileList });
 });
});

// GET /api/v1/download/:filename - download file with res.download()
app.get('/api/v1/download/:filename', (req, res) => {
 const filename = path.basename(req.params.filename);
 const filepath = path.join(UPLOAD_DIR, filename);

 if (!fs.existsSync(filepath)) {
    return res.status(404).json({ success: false, message: 'File not found' });
 }

 res.download(filepath);
});

// DELETE /api/v1/files/:filename - remove a file
app.delete('/api/v1/files/:filename', (req, res) => {
 const filename = path.basename(req.params.filename);
 const filepath = path.join(UPLOAD_DIR, filename);

 if (!fs.existsSync(filepath)) {
    return res.status(404).json({ success: false, message: 'File not found' });
 }

 fs.unlink(filepath, (err) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Failed to delete file' });
    }
    res.json({ success: true, message: `File ${filename} deleted successfully` });
 });
});

// Error handler: send Multer errors (file too large, wrong type) as JSON
// instead of Express's default HTML error page
app.use((err, req, res, next) => {
 if (err instanceof multer.MulterError) {
 const message = err.code === 'LIMIT_FILE_SIZE' ? 'The file is too large (max 2 MB)!' :
err.message;
 return res.status(400).json({ success: false, message });
 }
 res.status(err.status || 500).json({ success: false, message: err.message });
});
app.listen(PORT, () => console.log(`Upload server running on port ${PORT}`));