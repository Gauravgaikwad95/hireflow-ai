import { useState, useRef } from 'react';
import { Upload, X, FileText, CheckCircle } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner.jsx';

/**
 * Reusable file uploader with drag-and-drop, progress state, and preview.
 * Props:
 *  - onUpload(file) → async fn → returns { url, publicId, originalName }
 *  - accept: MIME string e.g. "application/pdf" or "image/*"
 *  - label: string
 *  - maxSizeMB: number (default 10)
 *  - onSuccess({ url, publicId, originalName }): callback
 */
export default function FileUploader({
  onUpload,
  accept = 'application/pdf',
  label = 'Upload File',
  maxSizeMB = 10,
  onSuccess,
  className = '',
}) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const validate = (file) => {
    if (!file) return 'No file selected';
    const allowedTypes = accept.split(',').map((t) => t.trim());
    const typeOk = allowedTypes.some((t) => {
      if (t.endsWith('/*')) return file.type.startsWith(t.replace('/*', '/'));
      return file.type === t;
    });
    if (!typeOk) return `Invalid file type. Allowed: ${accept}`;
    if (file.size > maxSizeMB * 1024 * 1024) return `File too large (max ${maxSizeMB} MB)`;
    return null;
  };

  const processFile = async (file) => {
    const err = validate(file);
    if (err) { setError(err); return; }
    setError('');
    setUploading(true);
    try {
      const result = await onUpload(file);
      setUploaded({ name: file.name, ...result });
      onSuccess?.({ name: file.name, ...result });
    } catch (e) {
      setError(e?.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const reset = () => {
    setUploaded(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  if (uploaded) {
    return (
      <div className={`flex items-center gap-3 p-4 border-2 border-green-200 bg-green-50 rounded-xl ${className}`}>
        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-green-800 truncate">{uploaded.name}</p>
          <p className="text-xs text-green-600">Uploaded successfully</p>
        </div>
        <button onClick={reset} className="text-green-400 hover:text-green-600">
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className={className}>
      <label
        className={`block border-2 border-dashed rounded-xl p-6 cursor-pointer transition-colors text-center
          ${dragging ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'}
          ${uploading ? 'pointer-events-none opacity-70' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={handleChange}
          disabled={uploading}
        />
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <LoadingSpinner size="sm" />
            <p className="text-sm text-gray-500">Uploading…</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            {accept.includes('pdf') ? (
              <FileText className="w-8 h-8 text-gray-300" />
            ) : (
              <Upload className="w-8 h-8 text-gray-300" />
            )}
            <div>
              <p className="text-sm font-medium text-gray-700">{label}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                Drag & drop or click to browse · Max {maxSizeMB} MB
              </p>
            </div>
          </div>
        )}
      </label>
      {error && <p className="text-xs text-red-500 mt-1.5">{error}</p>}
    </div>
  );
}
