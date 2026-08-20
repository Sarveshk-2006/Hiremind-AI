import { PdfTextExtractor } from './PdfTextExtractor';
import { DocxTextExtractor } from './DocxTextExtractor';

export class ResumeTextExtractionService {
  static async extractText(fileBuffer: Buffer, mimeType: string, fileName: string): Promise<string> {
    const ext = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));

    let rawText = '';

    if (mimeType === 'application/pdf' || ext === '.pdf') {
      rawText = await PdfTextExtractor.extract(fileBuffer);
    } else if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimeType === 'application/msword' ||
      ext === '.docx' ||
      ext === '.doc'
    ) {
      rawText = await DocxTextExtractor.extract(fileBuffer);
    } else {
      throw new Error(`Unsupported file type '${ext}'. Please upload a PDF or DOCX resume document.`);
    }

    const normalizedText = this.normalizeText(rawText);

    if (!normalizedText || normalizedText.trim().length < 20) {
      throw new Error('Extracted text is empty or unreadable. Please ensure your PDF or DOCX resume contains selectable text.');
    }

    return normalizedText;
  }

  static normalizeText(text: string): string {
    if (!text) return '';

    return text
      // Normalize line breaks
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      // Remove null bytes and non-printable control characters
      // eslint-disable-next-line no-control-regex
      .replace(/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/g, '')
      // Replace multiple horizontal spaces with a single space
      .replace(/[ \t]+/g, ' ')
      // Limit consecutive empty lines to a maximum of 2
      .replace(/\n{3,}/g, '\n\n')
      // Trim lines
      .split('\n')
      .map((line) => line.trim())
      .join('\n')
      .trim();
  }
}
