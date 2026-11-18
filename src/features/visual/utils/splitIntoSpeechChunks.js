export function splitIntoSpeechChunks(text, maxLength = 1800) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    while (start < text.length && /\s/.test(text[start])) start += 1;
    if (start >= text.length) break;

    const windowEnd = Math.min(start + maxLength, text.length);
    if (windowEnd === text.length) {
      chunks.push(text.slice(start).trim());
      break;
    }

    const windowText = text.slice(start, windowEnd);
    const minimumBoundary = Math.floor(maxLength * 0.55);
    const paragraphBreak = windowText.lastIndexOf('\n\n');
    let chunkEnd;

    if (paragraphBreak >= minimumBoundary) {
      chunkEnd = start + paragraphBreak + 2;
    } else {
      const sentenceBreaks = ['. ', '! ', '? ']
        .map((ending) => windowText.lastIndexOf(ending))
        .filter((index) => index >= minimumBoundary);
      if (sentenceBreaks.length > 0) {
        chunkEnd = start + Math.max(...sentenceBreaks) + 1;
      } else {
        const lineBreak = windowText.lastIndexOf('\n');
        const wordBreak = windowText.lastIndexOf(' ');
        const boundary = Math.max(lineBreak, wordBreak);
        chunkEnd = boundary >= minimumBoundary ? start + boundary + 1 : windowEnd;
      }
    }

    chunks.push(text.slice(start, chunkEnd).trim());
    start = chunkEnd;
  }

  return chunks.filter(Boolean);
}
