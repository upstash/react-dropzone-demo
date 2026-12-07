'use client';
import { useDropzone } from '@upstash/react-dropzone';

export default function Page() {
  const { getRootProps, getInputProps, isDragActive, isDragReject, uploads } = useDropzone('/api/upload');

  return (
    <main>
      <h1>Drop images, get URLs</h1>

      <div {...getRootProps({ role: 'button', className: 'dropzone', 'data-drag': isDragReject ? 'reject' : isDragActive ? 'accept' : undefined })}>
        <input {...getInputProps()} />
        {isDragReject ? 'Only images, please' : 'Drop images here, or click to pick'}
      </div>

      <ul aria-live="polite">
        {uploads.map((upload) => {
          // The local preview while it uploads, then the image from its public URL in the bucket.
          const thumbnail = upload.status === 'done' ? upload.blob.url : upload.pending ? upload.preview : undefined;
          return (
            <li key={upload.id}>
              {thumbnail && <img src={thumbnail} alt="" />}
              {upload.status === 'done' ? (
                <a href={upload.blob.url} target="_blank">{upload.blob.path}</a>
              ) : upload.status === 'error' ? (
                <p className="error">{upload.file.name}: {upload.error.message}</p>
              ) : (
                <progress value={upload.percent} max={100} aria-label={upload.file.name} />
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
