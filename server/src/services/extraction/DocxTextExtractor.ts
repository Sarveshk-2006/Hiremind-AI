import mammoth from 'mammoth';

export class DocxTextExtractor {
  static async extract(fileBuffer: Buffer): Promise<string> {
    try {
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      return result.value || '';
    } catch (error) {
      throw new Error(`DOCX text extraction failed: ${(error as Error).message}`);
    }
  }
}
