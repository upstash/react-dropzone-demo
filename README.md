# react-dropzone-demo

Drag-and-drop image uploads to [Upstash Blob](https://upstash.com/docs/blob) in two files: an 18-line route and a 41-line page, plus a little plain CSS.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/demo-dark.gif" />
  <img src="./.github/assets/demo-light.gif" alt="Three images dragged onto the dropzone upload with progress bars and turn into links to their public URLs, then a dragged text file is refused as the wrong type" width="576" />
</picture>

Files go straight from the browser to the bucket. The route only signs each upload and sets the limits; the page is a [`@upstash/react-dropzone`](https://github.com/upstash/react-dropzone) with progress, thumbnails and errors.

The demo has no sign-in, so anyone who can open a deployed copy can upload to its bucket. The comment in `route.ts` marks where a real app checks the user.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fupstash%2Freact-dropzone-demo&env=UPSTASH_BLOB_TOKEN&envDescription=The%20token%20of%20a%20public%20Upstash%20Blob%20bucket&envLink=https%3A%2F%2Fupstash.com%2Fdocs%2Fblob)

## Run it

You need an [Upstash](https://console.upstash.com) account and the [Upstash CLI](https://github.com/upstash/cli) (`npm i -g upstash`, then `upstash login`).

```bash
git clone https://github.com/upstash/react-dropzone-demo
cd react-dropzone-demo
upstash blob create --name react-dropzone-demo --visibility public --write-env .env.local
pnpm i
pnpm dev
```

`blob create` makes a public bucket and saves its token to `.env.local` as `UPSTASH_BLOB_TOKEN`, the one variable the app reads (see [`.env.example`](./.env.example)). Open http://localhost:3000 and drop some images.

## The code

### [`app/api/upload/route.ts`](./app/api/upload/route.ts) (18 lines)

```ts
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
```

### [`app/page.tsx`](./app/page.tsx) (41 lines)

```tsx
'use client';
import { useDropzone } from '@upstash/react-dropzone';

export default function Page() {
  const { getRootProps, getInputProps, isDragActive, isDragReject, uploads } = useDropzone('/api/upload');

  return (
    <main>
      <h1>Drop images, get URLs</h1>

      <div
        {...getRootProps({
          role: 'button',
          'aria-label': 'Drop images here, or click to pick',
          className: 'dropzone',
          'data-drag': isDragReject ? 'reject' : isDragActive ? 'accept' : undefined,
        })}
      >
        <input {...getInputProps()} />
        Drop images here, or click to pick
      </div>

      <ul aria-live="polite">
        {uploads.map((upload) => {
          // The local preview while it uploads, then the image from its public URL in the bucket.
          const thumbnail = upload.status === 'done' ? upload.blob.url : upload.pending ? upload.preview : undefined;
          return (
            <li key={upload.id}>
              {thumbnail && <img src={thumbnail} alt="" />}
              <div>
                {upload.status === 'done' ? <a href={upload.blob.url} target="_blank">{upload.file.name}</a> : upload.file.name}
                {upload.pending && <progress value={upload.percent} max={100} aria-label={upload.file.name} />}
                {upload.status === 'error' && <p className="error">{upload.error.message}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
```

The styling is plain CSS in [`app/globals.css`](./app/globals.css); the rest is the stock Next.js layout.

## Next steps

- [`@upstash/react-dropzone`](https://github.com/upstash/react-dropzone): every option, typed routes with `dropzoneHooks`, multiple routes, form fields, upload on submit, and a full-featured example with pause, resume and retry.
- [Upstash Blob docs](https://upstash.com/docs/blob): the upload handler, reading and deleting files, and bucket settings.
