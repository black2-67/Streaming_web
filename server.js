const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const app = express();
const UPLOADS = path.join(__dirname, 'public', 'uploads');
fs.mkdirSync(UPLOADS, { recursive: true });
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
const storage = multer.diskStorage({
  destination: UPLOADS,
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_'))
});
const upload = multer({ storage, limits: { fileSize: 500 * 1024 * 1024 } });
app.get('/api/videos', (req, res) => {
  const files = fs.readdirSync(UPLOADS).map(f => {
    const s = fs.statSync(path.join(UPLOADS, f));
    return { name: f, size: s.size, url: '/uploads/' + encodeURIComponent(f), uploadedAt: s.mtime };
  }).sort((a,b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  res.json(files);
});
app.post('/api/upload', upload.single('video'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No video uploaded' });
  const url = '/uploads/' + encodeURIComponent(req.file.filename);
  res.json({ name: req.file.filename, originalName: req.file.originalname, size: req.file.size, url, fullUrl: req.protocol + '://' + req.get('host') + url });
});
app.delete('/api/videos/:name', (req, res) => {
  const p = path.join(UPLOADS, path.basename(req.params.name));
  if (fs.existsSync(p)) fs.unlinkSync(p);
  res.json({ ok: true });
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Video Stream Link running on http://localhost:' + PORT));
