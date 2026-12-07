
import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  FileImage,
  Music,
  Video,
  Upload
} from 'lucide-react';

const allowedTypes = [
  'pdf', 'txt', 'png', 'jpg', 'jpeg',
  'webp', 'mp3', 'wav', 'mp4', 'webm'
];

const mimeTypes = {
  pdf: ['application/pdf'],
  txt: ['text/plain'],
  png: ['image/png'],
  jpg: ['image/jpeg'],
  jpeg: ['image/jpeg'],
  webp: ['image/webp'],
  mp3: ['audio/mpeg', 'audio/mp3'],
  wav: ['audio/wav', 'audio/x-wav'],
  mp4: ['video/mp4', 'audio/mp4'],
  webm: ['video/webm', 'audio/webm']
};

export default function FileUpload({
  onUpload,
  onCancel,
  acceptedTypes,
  maxSizeBytes,
  defaultTitle = 'Upload Study Material',
  defaultVisibility = 'private',
  isUploading = false
}) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dragging, setDragging] = useState(false);

  const inputRef = useRef(null);

  const allowedExtensions = acceptedTypes
    ? acceptedTypes.map((type) =>
      type.replace('.', '').toLowerCase()
    )
    : allowedTypes;

  const validateFile = (selectedFile) => {
    const extension = selectedFile.name
      .split('.')
      .pop()
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      return 'Unsupported file type. Please select a supported file.';
    }

    const validMimeTypes = mimeTypes[extension] || [];

    if (
      !selectedFile.type ||
      !validMimeTypes.includes(selectedFile.type)
    ) {
      return 'The file MIME type is invalid or unsupported.';
    }

    if (maxSizeBytes && selectedFile.size > maxSizeBytes) {
      return 'The selected file exceeds the allowed file size.';
    }

    return '';
  };

  const selectFile = (selectedFile) => {
    if (!selectedFile) return;

    const validationError = validateFile(selectedFile);

    if (validationError) {
      setFile(null);
      setError(validationError);
      setSuccess('');
      return;
    }

    setError('');
    setSuccess('');
    setFile(selectedFile);
  };

  const handleChange = (event) => {
    selectFile(event.target.files[0]);
    event.target.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    if (!isUploading) {
      selectFile(event.dataTransfer.files[0]);
    }
  };

  const handleRemove = () => {
    if (isUploading) return;

    setFile(null);
    setError('');
    setSuccess('');
    onCancel?.();
  };

  // Upload and clear the file after success
  const handleUpload = async () => {
    if (!file || isUploading) return;

    try {
      setError('');
      setSuccess('');

      const result = await onUpload?.(file);

      if (result === false) {
        return;
      }

      setFile(null);
      setSuccess('Material uploaded successfully!');
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getFileIcon = () => {
    if (!file) return FileText;

    const extension = file.name.split('.').pop().toLowerCase();

    if (['png', 'jpg', 'jpeg', 'webp'].includes(extension)) {
      return FileImage;
    }

    if (['mp3', 'wav'].includes(extension)) {
      return Music;
    }

    if (['mp4', 'webm'].includes(extension)) {
      return Video;
    }

    return FileText;
  };

  const SelectedFileIcon = getFileIcon();

  return (
    <div className="upload-container">
      <div
        className={`upload-box ${dragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!isUploading) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <div className="upload-icon-circle">
          <UploadCloud size={34} strokeWidth={1.7} />
        </div>

        <h3>{defaultTitle}</h3>

        <p className="upload-description">
          Drag and drop your study material here
        </p>

        <p className="upload-or">OR</p>

        <button
          type="button"
          className="upload-browse-button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
        >
          <Upload size={17} />
          Browse Files
        </button>

        <input
          ref={inputRef}
          id="material-file"
          type="file"
          accept={allowedExtensions.map((type) => `.${type}`).join(',')}
          onChange={handleChange}
          disabled={isUploading}
          aria-describedby="upload-help upload-error"
          style={{
            position: 'absolute',
            width: '1px',
            height: '1px',
            padding: 0,
            margin: '-1px',
            overflow: 'hidden',
            clip: 'rect(0, 0, 0, 0)',
            whiteSpace: 'nowrap',
            border: 0
          }}
        />

        <p id="upload-help" className="upload-format-help">
          Supported formats: {allowedExtensions.join(', ').toUpperCase()}
        </p>

        {maxSizeBytes && (
          <p className="upload-format-help">
            Maximum file size: {formatSize(maxSizeBytes)}
          </p>
        )}
      </div>

      {error && (
        <p id="upload-error" className="upload-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="upload-success" role="status">
          <CheckCircle2 size={18} />
          {success}
        </p>
      )}

      {file && (
        <div className="selected-file">
          <div className="selected-file-icon">
            <SelectedFileIcon size={24} />
          </div>

          <div className="selected-file-info">
            <strong>{file.name}</strong>
            <span>
              {formatSize(file.size)} · Ready to upload
            </span>
          </div>

          <CheckCircle2
            className="selected-file-check"
            size={21}
          />

          <button
            type="button"
            className="remove-file-button"
            onClick={handleRemove}
            disabled={isUploading}
            aria-label="Remove selected file"
          >
            <X size={18} />
          </button>

          <button
            type="button"
            className="upload-submit-button"
            onClick={handleUpload}
            disabled={isUploading}
          >
            {isUploading ? 'Uploading...' : 'Upload File'}
          </button>
        </div>
      )}
    </div>
  );
}
