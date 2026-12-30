import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-helium',
  googleCloudTtsApiKey: process.env.GOOGLE_CLOUD_TTS_API_KEY || '',
  googleCloudTtsServiceAccountJson: process.env.GOOGLE_CLOUD_TTS_SERVICE_ACCOUNT_JSON || '',
  googleApplicationCredentials: process.env.GOOGLE_APPLICATION_CREDENTIALS || '',
  googleCloudTtsMarathiVoice: process.env.GOOGLE_CLOUD_TTS_MARATHI_VOICE || 'mr-IN-Chirp3-HD-Aoede',
  dbPath: path.resolve(process.cwd(), process.env.SQLITE_DB_PATH || './data/vyaparmitra.sqlite'),
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || './data/uploads'),
  maxUploadBytes: 5 * 1024 * 1024, // 5 MB strict cap
  appUrl: process.env.APP_URL || 'http://localhost:3000',
};
