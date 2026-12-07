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
