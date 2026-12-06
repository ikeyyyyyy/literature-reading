/**
 * 浏览器端原文解析：PDF（pdf.js）、DOCX（mammoth）、TXT / MD（FileReader）
 *
 * - 解析结果一律先进入可编辑的文本框，用户确认/修正后再参与生成（兜底路径）。
 * - 扫描版 PDF 无法提取文字层时，返回 warning 而不是空字符串，界面会提示更换文件或手动粘贴。
 */

export interface ExtractResult {
  text: string;
  pages?: number;
  warning?: string;
  fileName: string;
}

const MAX_CHARS = 60_000;

async function extractPdf(file: File): Promise<ExtractResult> {
  const pdfjs = await import('pdfjs-dist');
  const workerMod = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = workerMod.default;

  const buffer = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buffer }).promise;
  const chunks: string[] = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    let line = '';
    content.items.forEach((item) => {
      const it = item as { str?: string; hasEOL?: boolean };
      if (typeof it.str !== 'string') return;
      line += it.str;
      if (it.hasEOL) {
        chunks.push(line);
        line = '';
      }
    });
    if (line) chunks.push(line);
    chunks.push('');
  }
  const text = chunks.join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX_CHARS);
  const result: ExtractResult = { text, pages: doc.numPages, fileName: file.name };
  if (text.replace(/\s/g, '').length < 40) {
    result.warning =
      '这份 PDF 几乎没有可提取的文字层，可能是扫描版/图片版。请改用文字版 PDF，或把关键段落手动粘贴到下方文本框（不要依赖猜读）。';
  }
  return result;
}

async function extractDocx(file: File): Promise<ExtractResult> {
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  const out = await mammoth.extractRawText({ arrayBuffer });
  const text = (out.value ?? '').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX_CHARS);
  return {
    text,
    fileName: file.name,
    warning: text.length < 20 ? 'DOCX 中未提取到有效文字，请确认文件未损坏，或改为手动粘贴。' : undefined,
  };
}

async function extractPlain(file: File): Promise<ExtractResult> {
  const text = (await file.text()).replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX_CHARS);
  return { text, fileName: file.name };
}

export async function extractFile(file: File): Promise<ExtractResult> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf')) return extractPdf(file);
  if (name.endsWith('.docx')) return extractDocx(file);
  if (name.endsWith('.doc')) {
    throw new Error('旧版 .doc 浏览器端无法可靠解析，请另存为 .docx 或粘贴文本。');
  }
  if (/\.(txt|md|markdown|text)$/.test(name) || file.type.startsWith('text/')) return extractPlain(file);
  throw new Error(`暂不支持的文件类型：${file.name}。请上传 PDF / DOCX / TXT。`);
}
