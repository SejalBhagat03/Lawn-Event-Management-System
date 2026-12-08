const { generateInvoicePDF } = require('../services/pdfService');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function test() {
    try {
        console.log("Starting PDF generation test...");
        const testInvoiceId = "69fda3d6b570976af084ee2f"; 
        
        const cloudinary = require('cloudinary').v2;
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET
        });

        const result = await generateInvoicePDF(testInvoiceId, 'pakka');
        
        const outputPath = path.join(__dirname, 'test_invoice.pdf');
        fs.writeFileSync(outputPath, result.buffer);
        
        console.log(`PDF saved to ${outputPath}`);
        console.log(`Buffer size: ${result.buffer.length}`);
    } catch (err) {
        console.error("Test failed:", err);
    }
}

test();
