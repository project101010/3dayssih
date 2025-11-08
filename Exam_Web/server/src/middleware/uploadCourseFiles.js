import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

// 20MB limit
const MAX_FILE_SIZE = 20 * 1024 * 1024;

// Allowed formats for Cloudinary validation (extension-like identifiers)
const allowedFormats = [
  'png',
  'jpg',
  'jpeg',
  'pdf',
  'docx',
  'ppt',
  'pptx',
  'mp4',
  'mp3',
  'wav',
];

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    return {
      folder: 'exam_web/courses',
      resource_type: 'auto',
      allowed_formats: allowedFormats,
      public_id: `course-${Date.now()}`,
    };
  },
});

const uploadCourseFiles = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
});

export default uploadCourseFiles;
