// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse: (buffer: Buffer) => Promise<{ text: string }> = require('pdf-parse');

export class PdfTextExtractor {
  static async extract(fileBuffer: Buffer): Promise<string> {
    try {
      const data = await pdfParse(fileBuffer);
      return data.text || '';
    } catch (error) {
      throw new Error(`PDF text extraction failed: ${(error as Error).message}`);
    }
  }
}
