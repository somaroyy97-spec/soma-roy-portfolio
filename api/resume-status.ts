import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

export default function handler(_req: IncomingMessage, res: ServerResponse): void {
  const pdfPath = path.join(process.cwd(), 'public', 'resume', 'soma-roy-cv.pdf');
  let available = false;
  try {
    available = fs.existsSync(pdfPath) && fs.statSync(pdfPath).size > 0;
  } catch {
    available = false;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.end(JSON.stringify({ available, path: '/resume/soma-roy-cv.pdf' }));
}
