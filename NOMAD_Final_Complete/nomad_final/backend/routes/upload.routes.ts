// ============================================================================
// upload.routes.ts — Upload images vers Cloudinary
// Copie dans : nomad-backend/src/main/routes/upload.routes.ts
// ============================================================================
import { Router, Request, Response } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (_, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Fichier non supporté — images uniquement'));
  },
});

// POST /api/upload/logo — Upload logo client
router.post('/logo', authMiddleware, upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Aucune image reçue' });

    const userId = (req as any).userId;
    const b64 = Buffer.from(req.file.buffer).toString('base64');
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: `nomad/logos/${userId}`,
      transformation: [{ width: 800, height: 800, crop: 'limit', quality: 'auto' }],
      resource_type: 'image',
    });

    res.json({ url: result.secure_url, publicId: result.public_id, width: result.width, height: result.height });
  } catch (err: any) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/upload/logo/:publicId — Supprimer une image
router.delete('/logo/:publicId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const publicId = decodeURIComponent(req.params.publicId);
    await cloudinary.uploader.destroy(publicId);
    res.json({ message: 'Image supprimée' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
