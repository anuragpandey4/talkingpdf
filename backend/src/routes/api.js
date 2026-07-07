const express = require('express');
const multer = require('multer');
const { handleUpload, handleChat } = require('../controllers/chatController');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/upload', upload.single('pdf'), handleUpload);
router.post('/chat', handleChat);

module.exports = router;
