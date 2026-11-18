import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

let pdfjsPromise;

export async function extractPdfText(source, { signal, onProgress, onPage } = {}) {
  if (!source) {
    throw new Error('A PDF URL or PDF.js-supported source is required.');
  }
  if (signal?.aborted) {
    throw new DOMException('PDF extraction was cancelled.', 'AbortError');
  }

  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist').catch((error) => {
      pdfjsPromise = null;
      throw error;
    });
  }
  const pdfjsLib = await pdfjsPromise;
  if (signal?.aborted) {
    throw new DOMException('PDF extraction was cancelled.', 'AbortError');
  }
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

  const loadingTask = pdfjsLib.getDocument(
    typeof source === 'string' ? { url: source } : source
  );
  let destroyPromise;
  const destroy = () => {
    if (!destroyPromise) destroyPromise = loadingTask.destroy();
    return destroyPromise;
  };
  const handleAbort = () => {
    destroy();
  };

  signal?.addEventListener('abort', handleAbort, { once: true });

  try {
    const pdf = await loadingTask.promise;
    const pages = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      if (signal?.aborted) {
        throw new DOMException('PDF extraction was cancelled.', 'AbortError');
      }

      onProgress?.({ pageNumber, pageCount: pdf.numPages, pagesProcessed: pageNumber - 1 });
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const text = buildPageText(content.items);
      page.cleanup();
      const pageResult = { pageNumber, text };
      pages.push(pageResult);
      onPage?.(pageResult);
    }

    const text = pages
      .map((page) => page.text)
      .filter(Boolean)
      .join('\n\n');

    return { text, pageCount: pdf.numPages, pages };
  } finally {
    signal?.removeEventListener('abort', handleAbort);
    await destroy();
  }
}

function buildPageText(items) {
  let text = '';
  let previousItem = null;

  for (const item of items) {
    if (typeof item.str !== 'string' || !item.str) continue;

    if (previousItem) {
      const previousY = previousItem.transform?.[5];
      const currentY = item.transform?.[5];
      const lineHeight = Math.max(
        1,
        Math.abs(previousItem.height || previousItem.transform?.[3] || 12)
      );
      const isNewParagraph =
        Number.isFinite(previousY) &&
        Number.isFinite(currentY) &&
        Math.abs(previousY - currentY) > lineHeight * 1.6;

      if (previousItem.hasEOL || isNewParagraph) {
        text = text.replace(/[ \t]+$/, '');
        text += isNewParagraph ? '\n\n' : '\n';
      } else if (needsSpace(text, item.str)) {
        text += ' ';
      }
    }

    text += item.str;
    previousItem = item;
  }

  return text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function needsSpace(previousText, nextText) {
  if (!previousText || /\s$/.test(previousText) || /^\s/.test(nextText)) return false;
  if (/[-\u2010-\u2011]$/.test(previousText)) return false;
  if (/^[,.;:!?%\u2026)\]}]/.test(nextText)) return false;
  const lastCharacter = previousText[previousText.length - 1];
  if ('([{“‘"\''.includes(lastCharacter)) return false;
  return true;
}
