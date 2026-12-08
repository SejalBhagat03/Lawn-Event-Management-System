// controllers/uploadController.js
const cloudinary = require('cloudinary').v2;
const logger = require('../utils/logger');

const cloudinaryEnabled = process.env.ENABLE_CLOUDINARY === 'true';
if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const uploadAadhaar = async (req, res) => {
  if (!cloudinaryEnabled) {
    return res.status(503).json({ success: false, message: 'Configure your own Cloudinary account to enable uploads.' });
  }

  // console.log('Upload endpoint hit')
  // console.log('File received:', req.file)
  // console.log('Cloudinary config:', {
  //   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  //   api_key:    process.env.CLOUDINARY_API_KEY,
  //   api_secret: process.env.CLOUDINARY_API_SECRET ? 'SET' : 'MISSING',
  // })

  try {
    let fileBuffer;
    let originalName = 'aadhaar_file';
    let mimeType;

    if (req.file) {
      fileBuffer = req.file.buffer;
      originalName = req.file.originalname;
      mimeType = req.file.mimetype;
    } else if (req.body.image) {
      // Handle base64 from offline sync
      const base64Str = req.body.image;
      const match = base64Str.match(/^data:(image\/\w+);base64,/);
      mimeType = match ? match[1] : 'image/jpeg';
      const base64Data = base64Str.replace(/^data:image\/\w+;base64,/, '');
      fileBuffer = Buffer.from(base64Data, 'base64');
      originalName = `offline_capture_${Date.now()}.${mimeType.split('/')[1]}`;
    } else {
      return res.status(400).json({ success: false, message: 'No file or image data provided.' });
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(mimeType)) {
      return res.status(400).json({ success: false, message: 'Only JPG, PNG, or PDF files are allowed.' });
    }

    if (fileBuffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: 'File size exceeds 5MB limit.' });
    }

    // Upload buffer directly to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder:        'greenkeeper/aadhaar',
          resource_type: mimeType === 'application/pdf' ? 'raw' : 'image',
          public_id:     `aadhaar_${Date.now()}`,
          ...(mimeType !== 'application/pdf' && {
            transformation: [{ quality: 'auto', fetch_format: 'auto' }],
          }),
        },
        (error, result) => {
          if (error) {
            reject(error)
          } else {
            resolve(result)
          }
        }
      );
      uploadStream.end(fileBuffer);
    });

    res.status(200).json({
      success:  true,
      url:      result.secure_url,
      fileName: originalName,
      publicId: result.public_id,
    });
  } catch (error) {
    // console.log('Upload catch error:', error)
    logger.error('Cloudinary upload failed:', error.message);
    res.status(500).json({ success: false, message: 'Upload failed. Please try again.' });
  }
};

module.exports = { uploadAadhaar };