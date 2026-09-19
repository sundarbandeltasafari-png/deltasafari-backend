const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

const sanitizeFilename = (origName, defaultName = 'deltasafari-image') => {
  if (!origName) return defaultName;
  const base = path.parse(origName).name;
  const slug = base
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // remove non-word characters except spaces and hyphens
    .replace(/[\s_-]+/g, '-') // convert spaces and underscores to single hyphen
    .replace(/^-+|-+$/g, ''); // trim leading and trailing hyphens
  return slug || defaultName;
};

const IMAGE_MIMES = [
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/x-png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'image/svg',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'image/ico',
  'image/icon',
  'image/x-ico',
  'text/ico',
  'application/ico',
  'application/x-ico'
];

const VIDEO_MIMES = [
  'video/mp4',
  'video/mpeg',
  'video/quicktime',
  'video/webm',
  'video/ogg'
];

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.ico'];
const VIDEO_EXTENSIONS = ['.mp4', '.mpeg', '.mov', '.webm', '.ogg'];

const createUploader = (type = 'image', subfolder = '') => {
  let maxSize = 50 * 1024 * 1024; // 50MB default for images
  if (type === 'video' || type === 'both') {
    maxSize = 100 * 1024 * 1024; // 100MB
  }

  // 2. Custom Storage Engine
  const customStorage = {
    _handleFile: (req, file, cb) => {
      const uploadPath = path.join('uploads', subfolder);
      fs.mkdirSync(uploadPath, { recursive: true });

      const cleanBase = sanitizeFilename(file.originalname, subfolder || 'deltasafari-image');
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e4)}`;
      const ext = path.extname(file.originalname || '').toLowerCase();
      const mime = (file.mimetype || '').toLowerCase();

      // Handle Videos
      if (mime.startsWith('video/') || VIDEO_EXTENSIONS.includes(ext)) {
        const videoExt = ext || '.mp4';
        const filename = `${cleanBase}-${uniqueSuffix}${videoExt}`;
        const fullPath = path.join(uploadPath, filename);
        const outStream = fs.createWriteStream(fullPath);

        file.stream.on('error', cb);
        outStream.on('error', cb);
        outStream.on('finish', () => {
          cb(null, {
            destination: uploadPath,
            filename: filename,
            path: fullPath.replace(/\\/g, '/'),
            mimetype: mime || 'video/mp4',
            size: outStream.bytesWritten
          });
        });
        file.stream.pipe(outStream);
        return;
      }

      // Handle SVG (Scalable Vector Graphics - preserved as vector XML, do not rasterize)
      if (ext === '.svg' || mime === 'image/svg+xml' || mime === 'image/svg') {
        const filename = `${cleanBase}-${uniqueSuffix}.svg`;
        const fullPath = path.join(uploadPath, filename);
        const outStream = fs.createWriteStream(fullPath);

        file.stream.on('error', cb);
        outStream.on('error', cb);
        outStream.on('finish', () => {
          cb(null, {
            destination: uploadPath,
            filename: filename,
            path: fullPath.replace(/\\/g, '/'),
            mimetype: 'image/svg+xml',
            size: outStream.bytesWritten
          });
        });
        file.stream.pipe(outStream);
        return;
      }

      // Handle ICO (Icons & Favicons - preserved as authentic icon format, sharp does not support ico)
      if (
        ext === '.ico' ||
        mime.includes('icon') ||
        mime.includes('ico')
      ) {
        const filename = `${cleanBase}-${uniqueSuffix}.ico`;
        const fullPath = path.join(uploadPath, filename);
        const outStream = fs.createWriteStream(fullPath);

        file.stream.on('error', cb);
        outStream.on('error', cb);
        outStream.on('finish', () => {
          cb(null, {
            destination: uploadPath,
            filename: filename,
            path: fullPath.replace(/\\/g, '/'),
            mimetype: 'image/x-icon',
            size: outStream.bytesWritten
          });
        });
        file.stream.pipe(outStream);
        return;
      }

      // Handle GIF (Preserve gif animations and transparency)
      if (ext === '.gif' || mime === 'image/gif') {
        const filename = `${cleanBase}-${uniqueSuffix}.gif`;
        const fullPath = path.join(uploadPath, filename);
        const outStream = fs.createWriteStream(fullPath);

        file.stream.on('error', cb);
        outStream.on('error', cb);
        outStream.on('finish', () => {
          cb(null, {
            destination: uploadPath,
            filename: filename,
            path: fullPath.replace(/\\/g, '/'),
            mimetype: 'image/gif',
            size: outStream.bytesWritten
          });
        });
        file.stream.pipe(outStream);
        return;
      }

      // Handle PNG (Preserve transparency for logos, icons, graphics)
      if (ext === '.png' || mime === 'image/png' || mime === 'image/x-png') {
        const filename = `${cleanBase}-${uniqueSuffix}.png`;
        const fullPath = path.join(uploadPath, filename);

        const transform = sharp()
          .resize({ width: 1200, withoutEnlargement: true })
          .png({ compressionLevel: 8 });

        const outStream = fs.createWriteStream(fullPath);

        file.stream.on('error', cb);
        transform.on('error', (err) => {
          // Fallback to direct stream if sharp fails
          const fallbackStream = fs.createWriteStream(fullPath);
          fallbackStream.on('error', cb);
          fallbackStream.on('finish', () => {
            cb(null, {
              destination: uploadPath,
              filename: filename,
              path: fullPath.replace(/\\/g, '/'),
              mimetype: 'image/png',
              size: fallbackStream.bytesWritten
            });
          });
          file.stream.pipe(fallbackStream);
        });
        outStream.on('error', cb);
        outStream.on('finish', () => {
          cb(null, {
            destination: uploadPath,
            filename: filename,
            path: fullPath.replace(/\\/g, '/'),
            mimetype: 'image/png',
            size: outStream.bytesWritten
          });
        });

        file.stream.pipe(transform).pipe(outStream);
        return;
      }

      // Handle WEBP
      if (ext === '.webp' || mime === 'image/webp') {
        const filename = `${cleanBase}-${uniqueSuffix}.webp`;
        const fullPath = path.join(uploadPath, filename);

        const transform = sharp()
          .resize({ width: 1200, withoutEnlargement: true })
          .webp({ quality: 85 });

        const outStream = fs.createWriteStream(fullPath);

        file.stream.on('error', cb);
        transform.on('error', cb);
        outStream.on('error', cb);
        outStream.on('finish', () => {
          cb(null, {
            destination: uploadPath,
            filename: filename,
            path: fullPath.replace(/\\/g, '/'),
            mimetype: 'image/webp',
            size: outStream.bytesWritten
          });
        });

        file.stream.pipe(transform).pipe(outStream);
        return;
      }

      // Handle JPEG / JPG and other raster images (optimize with progressive jpeg)
      const filename = `${cleanBase}-${uniqueSuffix}.jpg`;
      const fullPath = path.join(uploadPath, filename);

      const transform = sharp()
        .resize({ width: 1200, withoutEnlargement: true })
        .jpeg({ quality: 80, progressive: true });

      const outStream = fs.createWriteStream(fullPath);

      file.stream.on('error', cb);
      transform.on('error', cb);
      outStream.on('error', cb);
      outStream.on('finish', () => {
        cb(null, {
          destination: uploadPath,
          filename: filename,
          path: fullPath.replace(/\\/g, '/'),
          mimetype: 'image/jpeg',
          size: outStream.bytesWritten
        });
      });

      file.stream.pipe(transform).pipe(outStream);
    },

    _removeFile: (req, file, cb) => {
      if (file.path) {
        fs.unlink(file.path, cb);
      } else {
        cb(null);
      }
    }
  };

  // 3. Return the standard Multer instance configured with our custom engine
  return multer({
    storage: customStorage,
    limits: { fileSize: maxSize },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const mime = (file.mimetype || '').toLowerCase();
      const isImageMime = IMAGE_MIMES.includes(mime) || mime.startsWith('image/');
      const isVideoMime = VIDEO_MIMES.includes(mime) || mime.startsWith('video/');
      const isImageExt = IMAGE_EXTENSIONS.includes(ext);
      const isVideoExt = VIDEO_EXTENSIONS.includes(ext);

      if (type === 'video') {
        if (isVideoMime || isVideoExt) return cb(null, true);
        return cb(new Error(`Invalid file type for mode "video". Only videos are allowed.`));
      } else if (type === 'both') {
        if (isVideoMime || isImageMime || isVideoExt || isImageExt) return cb(null, true);
        return cb(new Error(`Invalid file type for mode "both". Allowed: Images (JPG, PNG, GIF, WEBP, SVG, ICO) and Videos.`));
      } else {
        // image mode
        if (isImageMime || isImageExt) return cb(null, true);
        return cb(new Error(`Invalid file type for mode "image". Allowed formats: JPG, PNG, GIF, WEBP, SVG, ICO.`));
      }
    }
  });
};

module.exports = { createUploader, sanitizeFilename };