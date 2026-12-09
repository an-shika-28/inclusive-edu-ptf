import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  FileText,
  LoaderCircle
} from 'lucide-react';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { notifyAuthenticationExpired } from '../../services/authService';

export default function MaterialPreview({ material }) {
  const [textContent, setTextContent] = useState('');
  const [textStatus, setTextStatus] = useState('idle');
  const [mediaError, setMediaError] = useState('');

  useEffect(() => {
    if (material?.fileType !== 'text' || !material.fileUrl) {
      return undefined;
    }

    let cancelled = false;
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!cancelled) {
        setMediaError('');
        setTextContent('');
        setTextStatus('loading');
      }
    });

    fetch(material.fileUrl, {
      signal: controller.signal,
      credentials: 'include'
    })
      .then(async (response) => {
        if (response.status === 401) notifyAuthenticationExpired();
        if (!response.ok) {
          throw new Error(`The text file could not be retrieved (${response.status}).`);
        }
        return response.text();
      })
      .then((content) => {
        if (!cancelled) {
          setTextContent(content);
          setTextStatus(content.trim() ? 'ready' : 'empty');
        }
      })
      .catch((error) => {
        if (!cancelled && error.name !== 'AbortError') {
          setTextStatus('error');
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [material]);

  if (!material) return null;

  if (material.status === 'processing') {
    return (
      <PreviewState
        icon={LoaderCircle}
        title="Material is processing"
        message="This preview will become available when processing is complete."
        iconClassName="animate-spin"
        live
      />
    );
  }

  if (material.status === 'failed') {
    return (
      <PreviewState
        icon={AlertCircle}
        title="Preview unavailable"
        message="This material could not be processed. Please try uploading it again or contact the material owner."
        alert
      />
    );
  }

  if (!material.fileUrl) {
    return (
      <PreviewState
        icon={AlertCircle}
        title="Preview unavailable"
        message="A preview is not available because this material does not have a usable file URL."
        alert
      />
    );
  }

  if (material.fileType === 'pdf') {
    return (
      <Card className="p-3 sm:p-4">
        <iframe
          title={`PDF preview: ${material.title}`}
          src={material.fileUrl}
          className="w-full h-[520px] max-h-[70vh] rounded-lg border border-[#CBD7E3]"
        />
        <div className="mt-3 flex justify-end">
          <Button
            variant="outline"
            icon={ExternalLink}
            onClick={() => window.open(material.fileUrl, '_blank', 'noopener,noreferrer')}
          >
            Open PDF in a new tab
          </Button>
        </div>
      </Card>
    );
  }

  if (material.fileType === 'image') {
    return (
      <Card className="p-3 sm:p-4">
        {mediaError ? (
          <PreviewState
            icon={AlertCircle}
            title="Image unavailable"
            message={mediaError}
            alert
          />
        ) : (
          <img
            src={material.fileUrl}
            alt={material.title || material.fileName || 'Uploaded material'}
            className="block max-h-[70vh] max-w-full mx-auto object-contain rounded-lg"
            onError={() => setMediaError('The image could not be loaded. It may be missing, damaged or in an unsupported format.')}
          />
        )}
      </Card>
    );
  }

  if (material.fileType === 'audio') {
    return (
      <Card className="p-4 sm:p-6">
        {mediaError && (
          <p role="alert" className="mb-4 text-sm font-medium text-[#A62837]">
            {mediaError}
          </p>
        )}
        <audio
          controls
          preload="metadata"
          className="w-full"
          onError={() => setMediaError('The browser could not play this audio. The file may be missing or use an unsupported format.')}
        >
          <source src={material.fileUrl} type={material.mimeType} />
          Your browser does not support the audio player.
        </audio>
      </Card>
    );
  }

  if (material.fileType === 'video') {
    return (
      <Card className="p-3 sm:p-4">
        {mediaError && (
          <p role="alert" className="mb-4 text-sm font-medium text-[#A62837]">
            {mediaError}
          </p>
        )}
        <video
          controls
          preload="metadata"
          className="w-full max-h-[70vh] rounded-lg bg-black"
          onError={() => setMediaError('The browser could not play this video. The file may be missing or use an unsupported format.')}
        >
          <source src={material.fileUrl} type={material.mimeType} />
          Your browser does not support the video player.
        </video>
      </Card>
    );
  }

  if (material.fileType === 'text') {
    if (textStatus === 'loading') {
      return (
        <PreviewState
          icon={LoaderCircle}
          title="Loading text"
          message="Retrieving the available text content..."
          iconClassName="animate-spin"
          live
        />
      );
    }
    if (textStatus === 'error') {
      return (
        <PreviewState
          icon={AlertCircle}
          title="Text could not be loaded"
          message="The text file could not be retrieved. Check that the file is still available and try again."
          alert
        />
      );
    }
    if (textStatus === 'empty') {
      return (
        <PreviewState
          icon={FileText}
          title="This text file is empty"
          message="There is no readable content to display."
          live
        />
      );
    }
    if (textStatus === 'ready') {
      return (
        <Card className="p-5 sm:p-7">
          <pre className="max-h-[70vh] overflow-auto whitespace-pre-wrap break-words font-sans text-base leading-7 text-[#2B1D16]">
            {textContent}
          </pre>
        </Card>
      );
    }
  }

  return (
    <PreviewState
      icon={AlertCircle}
      title="Unsupported file type"
      message={`The file type "${material.fileType}" cannot be previewed in this workspace.`}
      alert
    />
  );
}

function PreviewState({
  icon: Icon,
  title,
  message,
  iconClassName = '',
  alert = false,
  live = false
}) {
  return (
    <Card
      className="min-h-64 flex flex-col items-center justify-center text-center"
      role={alert ? 'alert' : undefined}
      aria-live={live ? 'polite' : undefined}
    >
      <Icon size={32} className={`mb-4 text-[#6E747F] ${iconClassName}`} aria-hidden="true" />
      <h2 className="text-lg font-bold text-[#0D3B66]">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-[#565B64]">{message}</p>
    </Card>
  );
}
