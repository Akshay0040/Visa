import { Platform } from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { generatePDF } from 'react-native-html-to-pdf';

export type ReceiptLineItem = { label: string; value: string };

const RECEIPT_HTML_TEMPLATE = (
  title: string,
  totalLabel: string,
  lineItems: ReceiptLineItem[],
  totalValue: string,
  date: string,
) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 24px; color: #00366B; font-size: 14px; }
    h1 { font-size: 20px; margin: 0 0 20px; color: #00366B; }
    .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
    .row:last-child { border-bottom: none; }
    .label { color: #707478; }
    .value { font-weight: 500; color: #00366B; text-align: right; }
    .total-row { margin-top: 12px; padding-top: 12px; border-top: 2px solid #00366B; font-weight: 600; font-size: 16px; }
    .date { margin-top: 20px; font-size: 12px; color: #707478; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <p class="date">${escapeHtml(date)}</p>
  ${lineItems.map((item) => `
    <div class="row">
      <span class="label">${escapeHtml(item.label)}</span>
      <span class="value">${escapeHtml(item.value)}</span>
    </div>
  `).join('')}
  <div class="row total-row">
    <span class="label">${escapeHtml(totalLabel)}</span>
    <span class="value">${escapeHtml(totalValue)}</span>
  </div>
</body>
</html>
`;

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (c) => map[c] ?? c);
}

/**
 * Generates a PDF receipt and saves it directly to the device (Downloads on Android, Documents on iOS).
 */
export async function downloadReceiptAsPdf(
  lineItems: ReceiptLineItem[],
  totalValue: string,
  options?: {
    title?: string;
    totalLabel?: string;
  },
): Promise<{ success: boolean; filePath?: string; error?: string }> {
  const title = options?.title ?? 'Payment summary';
  const totalLabel = options?.totalLabel ?? 'Total';
  const date = new Date().toLocaleString();

  const html = RECEIPT_HTML_TEMPLATE(title, totalLabel, lineItems, totalValue, date);
  // Unique name every time to avoid "file already exists" when copying (timestamp + random suffix).
  const uniqueId = `${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
  const fileName = `payment_receipt_${uniqueId}.pdf`;

  // iOS only accepts 'Documents' as custom directory; Android uses default cache if omitted.
  const pdfOptions: { html: string; fileName: string; directory?: string } = {
    html,
    fileName: `payment_receipt_${uniqueId}`,
  };
  if (Platform.OS === 'ios') {
    pdfOptions.directory = 'Documents';
  }

  try {
    const result = await generatePDF(pdfOptions);
    const sourcePath = result?.filePath;
    if (!sourcePath) {
      return { success: false, error: 'No file path returned' };
    }

    const normalizedSource = sourcePath.replace(/^file:\/\//, '');
    const { fs } = ReactNativeBlobUtil;

    if (Platform.OS === 'ios') {
      // On iOS the library already writes to Documents; copying to the same folder causes "already exists".
      return { success: true, filePath: normalizedSource };
    }

    // Android: copy to Media Store Downloads so the file is visible in Files/Downloads app.
    const contentUri = await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
      {
        name: fileName,
        parentFolder: '',
        mimeType: 'application/pdf',
      },
      'Download',
      normalizedSource,
    );
    return { success: true, filePath: contentUri };
  } catch (e: any) {
    return { success: false, error: e?.message ?? String(e) };
  }
}
