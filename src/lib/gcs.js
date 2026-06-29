import { Storage } from '@google-cloud/storage';

const storage = new Storage({
  projectId: process.env.GCS_PROJECT_ID,
  credentials: {
    client_email: process.env.GCS_CLIENT_EMAIL,
    private_key: process.env.GCS_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
});

export const bucketName = process.env.GCS_BUCKET_NAME || '';
export const bucket = storage.bucket(bucketName);

export async function uploadToGCS(fileBuffer, destination, mimeType) {
  const file = bucket.file(destination);
  await file.save(fileBuffer, {
    metadata: { 
      contentType: mimeType,
      cacheControl: 'public, max-age=31536000'
    },
    resumable: false,
  });
  return `https://storage.googleapis.com/${bucketName}/${destination}`;
}
