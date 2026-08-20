/* eslint-disable @typescript-eslint/no-explicit-any */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfModule: any = require('pdf-parse');

export class PdfTextExtractor {
  static async extract(fileBuffer: Buffer): Promise<string> {
    try {
      if (typeof pdfModule === 'function') {
        const data = await pdfModule(fileBuffer);
        return data.text || '';
      }

      const PDFParseClass = pdfModule.PDFParse || pdfModule.default;
      if (PDFParseClass) {
        const parser = new PDFParseClass({ data: fileBuffer });
        const result = await parser.getText();
        return result.text || '';
      }

      throw new Error('PDF parsing module could not be initialized.');
    } catch (error) {
      throw new Error(`PDF text extraction failed: ${(error as Error).message}`);
    }
  }
}
