import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { deleteImageAsset, uploadImageAsset } from '../services/uploadService.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB max banner size
  },
});

router.post('/image', requireAuth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a JPG, PNG, or WebP image.' });
    }
    const folder = req.body?.folder || 'banners';
    const asset = await uploadImageAsset(req.file, folder);
    return res.status(201).json({ asset });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Image upload failed' });
  }
});

router.delete('/image', requireAuth, async (req, res) => {
  try {
    const { publicId } = req.body || {};
    await deleteImageAsset(publicId);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
