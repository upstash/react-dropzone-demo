# react-dropzone-demo

Drag-and-drop image uploads to [Upstash Blob](https://upstash.com/docs/blob) in two files: an 18-line route and a 65-line page.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/demo-dark.png" />
  <img src="./.github/assets/demo-light.png" alt="Two dropped images uploaded, with thumbnails and links to their public URLs, a third one uploading with a progress bar, and a text file refused as the wrong type" width="576" />
</picture>

Files go straight from the browser to the bucket. The route only signs each upload and sets the limits; the page is a styled [`@upstash/react-dropzone`](https://github.com/upstash/react-dropzone) with progress, thumbnails and errors.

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

### [`app/page.tsx`](./app/page.tsx) (65 lines)

```tsx
'use client';
import { useDropzone } from '@upstash/react-dropzone';

export default function Page() {
  const { getRootProps, getInputProps, isDragActive, isDragReject, uploads, constraints } = useDropzone('/api/upload');

  const zoneColor = isDragReject
    ? 'border-rose-400 bg-rose-50 dark:bg-rose-400/10'
    : isDragActive
      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-400/10'
      : 'border-zinc-300 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-500';

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-16">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Drop images, get URLs</h1>
        <p className="text-zinc-500 dark:text-zinc-400">They upload straight from your browser to Upstash Blob.</p>
      </div>

      <div
        {...getRootProps({
          role: 'button',
          'aria-label': 'Upload images',
          className: `cursor-pointer rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${zoneColor}`,
        })}
      >
        <input {...getInputProps()} />
        <p className="font-medium">{isDragReject ? 'This file type is not allowed' : isDragActive ? 'Drop to upload' : 'Drop images here, or click to pick'}</p>
        {constraints?.contentTypes && constraints.maxSize && (
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {constraints.contentTypes.map((type) => type.split('/')[1].toUpperCase()).join(', ')} up to {constraints.maxSize / 1_000_000} MB
          </p>
        )}
      </div>

      <ul aria-live="polite" className="flex flex-col gap-3">
        {uploads.map((upload) => {
          // The local preview while it uploads, then the image from its public URL in the bucket.
          const thumbnail = upload.status === 'done' ? upload.blob.url : upload.pending ? upload.preview : undefined;
          return (
            <li key={upload.id} className="flex items-center gap-4 rounded-xl bg-white p-3 shadow-sm ring-1 ring-zinc-900/5 dark:bg-zinc-900 dark:ring-white/10">
              <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
                {thumbnail && <img src={thumbnail} alt="" className="size-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{upload.file.name}</p>
                {upload.status === 'error' ? (
                  <p className="text-sm text-rose-600 dark:text-rose-400">{upload.error.message}</p>
                ) : upload.status === 'done' ? (
                  <a href={upload.blob.url} target="_blank" className="block truncate text-sm text-emerald-600 hover:underline dark:text-emerald-400">
                    {upload.blob.path}
                  </a>
                ) : (
                  <div role="progressbar" aria-label={`Uploading ${upload.file.name}`} aria-valuenow={upload.percent} className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div className="h-full bg-emerald-500 transition-[width]" style={{ width: `${upload.percent}%` }} />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
```

The rest is the stock Next.js layout and Tailwind setup.

## Next steps

- [`@upstash/react-dropzone`](https://github.com/upstash/react-dropzone): every option, typed routes with `dropzoneHooks`, multiple routes, form fields, upload on submit, and a full-featured example with pause, resume and retry.
- [Upstash Blob docs](https://upstash.com/docs/blob): the upload handler, reading and deleting files, and bucket settings.
