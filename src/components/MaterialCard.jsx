
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Image,
  Music,
  Video,
  Download,
  Eye,
  CalendarDays,
  File
} from 'lucide-react';

const fileConfig = {
  pdf: {
    icon: FileText,
    label: 'PDF DOCUMENT',
    className: 'file-pdf'
  },
  text: {
    icon: FileText,
    label: 'TEXT DOCUMENT',
    className: 'file-text'
  },
  image: {
    icon: Image,
    label: 'IMAGE',
    className: 'file-image'
  },
  audio: {
    icon: Music,
    label: 'AUDIO',
    className: 'file-audio'
  },
  video: {
    icon: Video,
    label: 'VIDEO',
    className: 'file-video'
  }
};

export default function MaterialCard({ material }) {
  const navigate = useNavigate();

  const config = fileConfig[material.fileType] || {
    icon: File,
    label: 'FILE',
    className: 'file-default'
  };

  const Icon = config.icon;

  const handlePreview = () => {
    navigate(`/workspace/${material.id}`);
  };

  const uploadedDate = material.createdAt
    ? new Date(material.createdAt).toLocaleDateString(
      'en-IN',
      { day: 'numeric', month: 'short', year: 'numeric' }
    )
    : 'Date unavailable';

  return (
    <article className="material-card">
      <div className="material-card-top">
        <div className={`material-file-icon ${config.className}`}>
          <Icon size={27} strokeWidth={1.8} />
        </div>

        <span className={`material-type-label ${config.className}`}>
          {config.label}
        </span>
      </div>

      <div className="material-info">
        <h3 title={material.title}>
          {material.title || material.fileName}
        </h3>

        <p className="material-filename">
          {material.fileName}
        </p>
      </div>

      <div className="material-meta">
        <span>
          <CalendarDays size={14} />
          {uploadedDate}
        </span>

        <span className={`material-status ${material.status === 'ready' ? 'status-ready' : 'status-pending'}`}>
          <span className="status-dot" />
          {material.status || 'Unknown'}
        </span>
      </div>

      {material.visibility && (
        <div className="material-visibility">
          {material.visibility === 'shared'
            ? 'Shared with students'
            : 'Private material'}
        </div>
      )}

      <div className="material-actions">
        <button
          type="button"
          className="material-open-button"
          onClick={handlePreview}
          aria-label={`Open ${material.title}`}
        >
          <Eye size={16} />
          Open
        </button>

        {material.fileUrl && (
          <a
            className="material-download-button"
            href={material.fileUrl}
            download={material.fileName}
            aria-label={`Download ${material.fileName}`}
          >
            <Download size={16} />
            Download
          </a>
        )}
      </div>
    </article>
  );
}
