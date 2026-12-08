const puppeteer = require('puppeteer');
const admin = require('firebase-admin');
const cloudinary = require('cloudinary').v2;

const cloudinaryEnabled = process.env.ENABLE_CLOUDINARY === 'true';
if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * GENERATE PDF AND UPLOAD TO CLOUDINARY
 * Optimized for Render.com (Linux) environment.
 */
const generateInvoicePDF = async (bookingId, type = 'pakka') => {
  if (!cloudinaryEnabled) {
    throw new Error('Configure your own Cloudinary account to enable invoice PDFs.');
  }

  let browser;
  try {
    console.log(`[PDF] Starting generation for: ${bookingId} (${type})`);

    // Clean the Frontend URL (remove trailing slash)
    const baseUrl = process.env.FRONTEND_URL.replace(/\/+$/, '');
    const printUrl = `${baseUrl}/print/invoice/${bookingId}?secret=${process.env.PDF_SECRET}`;

    console.log(`[PDF] Targeting URL: ${printUrl}`);

    const isLinux = process.platform === 'linux';
    
    browser = await puppeteer.launch({
      headless: "new",
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-first-run',
        '--no-zygote',
        ...(isLinux ? ['--single-process'] : []),
        '--disable-extensions'
      ],
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || null,
    });

    const page = await browser.newPage();

    // Set viewport for a clean A4 look
    await page.setViewport({ width: 1200, height: 1600 });

    // Go to the URL and wait for it to be completely idle
    await page.goto(printUrl, { 
      waitUntil: ['networkidle0', 'domcontentloaded'],
      timeout: 60000 
    });

    // EXTRA WAIT: Ensure React has finished rendering the data
    await new Promise(r => setTimeout(r, 8000)); 

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
    });

    await browser.close();
    browser = null;

    if (!pdfBuffer || pdfBuffer.length < 1000) {
      throw new Error("Generated PDF is too small or empty.");
    }

    console.log(`[PDF] Successfully generated. Buffer size: ${pdfBuffer.length} bytes`);
    
    // ── UPLOAD TO CLOUDINARY (Fallback since Firebase Storage is blocked) ──
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'invoices',
          public_id: `invoice_${type}_${bookingId}_${Date.now()}`,
          resource_type: 'image', // Cloudinary uses 'image' for previewable PDFs
          access_mode: 'public'
        },
        (error, result) => {
          if (error) {
            console.error('[Cloudinary Error]', error);
            reject(error);
          } else {
            console.log(`[Cloudinary] Uploaded: ${result.secure_url}`);
            resolve({ 
              url: result.secure_url, 
              buffer: pdfBuffer,
              type,
              configType: type
            });
          }
        }
      );
      uploadStream.end(pdfBuffer);
    });

  } catch (error) {
    console.error(`[PDF Error] ${error.message}`);
    if (browser) await browser.close();
    throw error;
  }
};

/**
 * ENSURE PDF EXISTS
 * Checks if PDF is already generated, otherwise generates it.
 */
const ensureInvoicePDF = async (invoice) => {
  if (invoice.pdfUrl) {
    return { url: invoice.pdfUrl };
  }
  const result = await generateInvoicePDF(invoice.bookingId, invoice.invoiceType || 'pakka');
  invoice.pdfUrl = result.url;
  await invoice.save();
  return result;
};

module.exports = { generateInvoicePDF, ensureInvoicePDF };
