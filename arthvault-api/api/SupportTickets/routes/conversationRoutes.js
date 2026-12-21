const express = require('express');
const multer = require('multer');
const path = require('path');
const { getConversation, addMessage, addMessageWithFiles } = require('../controller/ConversationController');

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), 'api/uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'conversation-' + uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, JPG, PNG, GIF) and PDF files are allowed'));
    }
  }
});

// Routes
router.get('/conversation/:ticketId', getConversation);
router.post('/conversation/:ticketId', addMessage);
router.post('/conversation/:ticketId/files', upload.array('files', 100), addMessageWithFiles);

module.exports = router;

