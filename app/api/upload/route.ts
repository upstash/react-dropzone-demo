import { uniquePath, uploadHandler } from '@upstash/blob';

// Signs each upload, so the browser sends the file straight to the bucket in UPSTASH_BLOB_TOKEN.
const uploads = uploadHandler({
  // The dropzone reads these limits from this route, so the page never repeats them.
  constraints: {
    maxSize: '4mb',
    contentTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'],
  },

  // This demo has no users and no database. A real app checks the user here and refuses with
  // `throw new BlobError('unauthorized')` when there is none.
  onBeforeUpload: ({ file }) => {
    return { path: uniquePath(`demo/${file.name}`) };
  },
});

export const { GET, POST } = uploads;
