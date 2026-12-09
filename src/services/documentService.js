
import * as pdfjs from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { notifyAuthenticationExpired } from './authService';

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

export async function extractDocumentPages(material) {
  if (!material?.fileUrl) {
    throw new Error('Document is unavailable.');
  }

  if (material.fileType === 'text') {
    const response = await fetch(material.fileUrl, {
      credentials: 'include'
    });
    if (response.status === 401) {
      notifyAuthenticationExpired();
    }

    if (!response.ok) {
      throw new Error('Could not load the text file.');
    }

    const text = await response.text();

    return text.match(/[\s\S]{1,10000}/g) || [''];
  }

  if (material.fileType !== 'pdf') {
    throw new Error(
      'Learning support currently supports PDF and TXT files.'
    );
  }

  const response = await fetch(material.fileUrl, {
    credentials: 'include'
  });
  if (response.status === 401) {
    notifyAuthenticationExpired();
  }

  if (!response.ok) {
    throw new Error(
      `Could not load PDF: ${response.status}`
    );
  }

  const buffer = await response.arrayBuffer();

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer)
  });

  try {
    const pdf = await loadingTask.promise;
    const pages = [];

    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const content = await page.getTextContent();

      const text = content.items
        .map(item => {
          if (!('str' in item)) return '';

          return item.str + (item.hasEOL ? '\n' : ' ');
        })
        .join('')
        .trim();

      pages.push(text);

      page.cleanup();
    }

    return pages;
  } finally {
    await loadingTask.destroy();
  }
}
