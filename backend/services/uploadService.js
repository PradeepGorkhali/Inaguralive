import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.resolve(__dirname, '../uploads');
const BANNERS_DIR = path.resolve(UPLOADS_ROOT, 'banners');

const ALLOWED_MIME_MAP = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function detectImageDimensions(buffer, ext) {
  try {
    if (ext === 'png' && buffer.length >= 24) {
      return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
      };
    }
    if (ext === 'jpg') {
      let i = 2;
      while (i < buffer.length - 9) {
        if (buffer[i] === 0xff) {
          const marker = buffer[i + 1];
          if (marker >= 0xc0 && marker <= 0xc3) {
            return {
              height: buffer.readUInt16BE(i + 5),
              width: buffer.readUInt16BE(i + 7),
            };
          }
          const len = buffer.readUInt16BE(i + 2);
          if (len < 2) break;
          i += 2 + len;
        } else {
          i++;
        }
      }
    }
    if (ext === 'webp' && buffer.length >= 30) {
      const chunk = buffer.toString('ascii', 12, 16);
      if (chunk === 'VP8X') {
        const w = 1 + buffer.readUIntLE(24, 3);
        const h = 1 + buffer.readUIntLE(27, 3);
        return { width: w, height: h };
      }
    }
  } catch {
    // fallback below
  }
  return { width: 1920, height: 1080 };
}

function validateMagicBytes(buffer, mime) {
  if (!buffer || buffer.length < 12) return false;
  if (mime === 'image/png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === 'image/webp') {
    return (
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    );
  }
  return false;
}

export async function uploadImageAsset(file, folder = 'banners') {
  if (!file || !file.buffer) {
    throw new Error('No image file provided');
  }
  const ext = ALLOWED_MIME_MAP[file.mimetype];
  if (!ext) {
    throw new Error('Unsupported format. Allowed: JPG, JPEG, PNG, WebP.');
  }
  if (!validateMagicBytes(file.buffer, file.mimetype)) {
    throw new Error('Invalid image file signature.');
  }

  const dims = detectImageDimensions(file.buffer, ext);
  const aspectRatio =
    dims.width && dims.height
      ? dims.width >= dims.height
        ? `${(dims.width / dims.height).toFixed(2)}:1`
        : `1:${(dims.height / dims.width).toFixed(2)}`
      : '16:9';

  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: env.cloudinary.cloudName,
      api_key: env.cloudinary.apiKey,
      api_secret: env.cloudinary.apiSecret,
      secure: true,
    });

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `inagura/${folder}`,
          resource_type: 'image',
          quality: 'auto:best',
          fetch_format: 'auto',
        },
        (err, res) => {
          if (err) reject(err);
          else resolve(res);
        }
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width || dims.width,
      height: result.height || dims.height,
      format: result.format || ext,
      aspectRatio,
      storage: 'cloudinary',
    };
  }

  // Secure local storage fallback when Cloudinary credentials are not configured
  const safeFolder = folder === 'logos' || folder === 'guests' ? folder : 'banners';
  const targetDir = path.resolve(UPLOADS_ROOT, safeFolder);
  if (!targetDir.startsWith(UPLOADS_ROOT + path.sep)) {
    throw new Error('Invalid storage path');
  }
  fs.mkdirSync(targetDir, { recursive: true });
  const filename = `${crypto.randomUUID()}.${ext}`;
  const fullPath = path.resolve(targetDir, filename);
  if (!fullPath.startsWith(targetDir + path.sep)) {
    throw new Error('Path traversal rejected');
  }
  fs.writeFileSync(fullPath, file.buffer);

  return {
    url: `/uploads/${safeFolder}/${filename}`,
    publicId: `${safeFolder}/${filename}`,
    width: dims.width,
    height: dims.height,
    format: ext,
    aspectRatio,
    storage: 'local',
  };
}

export async function deleteImageAsset(publicId) {
  if (!publicId) return;
  if (isCloudinaryConfigured() && !publicId.includes('.')) {
    try {
      cloudinary.config({
        cloud_name: env.cloudinary.cloudName,
        api_key: env.cloudinary.apiKey,
        api_secret: env.cloudinary.apiSecret,
        secure: true,
      });
      await cloudinary.uploader.destroy(publicId);
    } catch {
      // ignore cleanup error
    }
    return;
  }

  const fullPath = path.resolve(UPLOADS_ROOT, publicId);
  if (fullPath.startsWith(UPLOADS_ROOT + path.sep) && fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // ignore cleanup error
    }
  }
}

export { BANNERS_DIR, UPLOADS_ROOT };
