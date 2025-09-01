const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createCanvas, loadImage, registerFont } = require('canvas');

const app = express();
const PORT = process.env.PORT || 3000;

// Set up Multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Serve static files
app.use(express.static('public'));

// Parse form data
app.use(express.urlencoded({ extended: true }));

// Web-safe fonts (must be available on system or bundled)
const fonts = [
  { name: 'Arial', css: 'Arial, sans-serif' },
  { name: 'Courier New', css: 'Courier New, Courier, monospace' },
  { name: 'Georgia', css: 'Georgia, serif' },
  { name: 'Times New Roman', css: 'Times New Roman, Times, serif' },
  { name: 'Verdana', css: 'Verdana, Geneva, sans-serif' }
];

// Main form
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Handle form submission
app.post('/generate', upload.single('bgImage'), async (req, res) => {
  try {
    const text = req.body.text || '';
    const color = req.body.color || '#000000';
  const font = req.body.font || 'Arial';
  const fontSize = parseInt(req.body.fontSize) || 48;
  const isBold = req.body.bold === 'true' || req.body.bold === true;
  const isItalic = req.body.italic === 'true' || req.body.italic === true;
    const x = parseFloat(req.body.x) || 300;
    const y = parseFloat(req.body.y) || 200;
    const width = parseInt(req.body.width) || 600;
    const height = parseInt(req.body.height) || 400;
    let bgPath;
    if (req.file) {
      bgPath = req.file.path;
    } else {
      bgPath = path.join(__dirname, 'public', 'default-bg.jpg');
    }

    // Load background image
    const bgImage = await loadImage(bgPath);
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bgImage, 0, 0, width, height);

    // Set font
  let fontStyle = '';
  if (isItalic) fontStyle += 'italic ';
  if (isBold) fontStyle += 'bold ';
  ctx.font = `${fontStyle}${fontSize}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);

    // Output image
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', 'attachment; filename="generated.png"');
    canvas.createPNGStream().pipe(res);

    // Clean up uploaded file
    if (req.file) fs.unlink(req.file.path, () => {});
  } catch (err) {
    res.status(500).send('Error generating image.');
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
