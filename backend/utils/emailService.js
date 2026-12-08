/**
 * EMAIL SERVICE (Brevo API Integration)
 * High-performance, SaaS-grade transactional email delivery.
 * Bypasses all SMTP port blocking on Render.
 */

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

/**
 * Send Invoice Emails with PDF Attachments via Brevo API
 * @param {Object} booking - The booking document
 * @param {Object} pakkaInv - The Pakka invoice document
 * @param {Object} kacchaInv - The Kaccha invoice document
 * @param {Buffer} pakkaBuffer - The raw PDF buffer for Pakka
 * @param {Buffer} kacchaBuffer - The raw PDF buffer for Kaccha
 */
/**
 * Send Comprehensive Booking Confirmation with Links to Invoice PDFs
 * We use direct Cloudinary links instead of physical attachments to 
 * ensure 100% deliverability and avoid API parameter errors.
 */
const sendInvoiceEmails = async (booking, pakkaInv, kacchaInv, pakkaBuffer, kacchaBuffer) => {
    try {
        if (process.env.ENABLE_EMAIL !== 'true') {
            console.warn('[Email] Disabled until your own email provider is configured.');
            return false;
        }

        const apiKey = process.env.BREVO_API_KEY;
        const senderEmail = process.env.EMAIL_USER;
        const customerEmail = booking.email;

        if (!customerEmail) {
            console.warn('[Brevo] No customer email found for booking:', booking.bookingId);
            return false;
        }

        if (!apiKey) {
            console.error('[Brevo] ERROR: BREVO_API_KEY is missing.');
            return false;
        }

        const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '');

        // Table-based HTML for maximum compatibility with all email clients
        // Buttons point to public Cloudinary URLs so they work perfectly on mobile phones
        const html = `
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family: Arial, sans-serif; color: #333; background-color: #f4f7f9; padding: 20px;">
                <tr>
                    <td align="center">
                        <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0;">
                            <tr>
                                <td style="padding: 40px 30px; text-align: center; background-color: #0d2461;">
                                    <h1 style="color: #ffffff; margin: 0; font-size: 26px;">Booking Confirmed!</h1>
                                    <p style="color: #cbd5e1; margin: 10px 0 0 0; font-size: 16px;">Utopia Lawn Management Reservation</p>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 30px;">
                                    <p style="font-size: 16px; margin: 0 0 20px 0;">Hello <strong>${booking.client}</strong>,</p>
                                    <p style="font-size: 15px; line-height: 1.6; margin: 0 0 25px 0;">Your reservation has been successfully confirmed. Please find your official Tax Invoice and Internal Voucher attached and linked below.</p>
                                    
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border-radius: 10px; border: 1px solid #edf2f7; margin-bottom: 25px;">
                                        <tr>
                                            <td style="padding: 20px;">
                                                <h3 style="margin: 0 0 15px 0; font-size: 17px; color: #0d2461; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px;">Reservation Details</h3>
                                                <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size: 14px;">
                                                    <tr><td style="padding: 6px 0; color: #64748b; width: 120px;"><strong>Booking ID:</strong></td><td style="padding: 6px 0;">#${booking.bookingId}</td></tr>
                                                    <tr><td style="padding: 6px 0; color: #64748b; width: 120px;"><strong>Check-in Date:</strong></td><td style="padding: 6px 0;">${booking.date}</td></tr>
                                                    <tr><td style="padding: 6px 0; color: #64748b; width: 120px;"><strong>Package:</strong></td><td style="padding: 6px 0;">${booking.pkg}</td></tr>
                                                </table>
                                            </td>
                                        </tr>
                                    </table>

                                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 25px;">
                                        <tr>
                                            <td style="padding-bottom: 15px;"><p style="margin:0; font-weight:bold;">Download Your Documents:</p></td>
                                        </tr>
                                        <tr>
                                            <td>
                                                <table border="0" cellspacing="0" cellpadding="0">
                                                    <tr>
                                                        ${pakkaInv?.pdfUrl ? `
                                                        <td style="padding-right: 15px;">
                                                            <a href="${pakkaInv.pdfUrl}" target="_blank" style="background-color: #0d2461; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px; display: inline-block;">Tax Invoice</a>
                                                        </td>
                                                        ` : ''}
                                                        ${kacchaInv?.pdfUrl ? `
                                                        <td>
                                                            <a href="${kacchaInv.pdfUrl}" target="_blank" style="background-color: #f0f4ff; color: #0d2461; padding: 12px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px; border: 1px solid #0d246130; display: inline-block;">Internal Invoice</a>
                                                        </td>
                                                        ` : ''}
                                                    </tr>
                                                </table>
                                            </td>
                                        </tr>
                                    </table>

                                    <p style="font-size: 15px; line-height: 1.6; margin: 0;">We look forward to welcoming you soon!</p>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 20px; text-align: center; border-top: 1px solid #eee; background-color: #f9fafb;">
                                    <p style="font-size: 12px; color: #9ca3af; margin: 0;">Utopia Lawn Management · Automated Transactional Email</p>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        `;

        const payload = {
            sender: { email: senderEmail }, 
            to: [{ email: customerEmail, name: booking.client }],
            subject: `Booking Confirmed #${booking.bookingId}`,
            htmlContent: html,
            textContent: `Booking Confirmed! Hello ${booking.client}, your reservation #${booking.bookingId} for ${booking.date} is confirmed.`
        };

        const response = await fetch(BREVO_API_URL, {
            method: 'POST',
            headers: { 'accept': 'application/json', 'api-key': apiKey, 'content-type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            const result = await response.json();
            console.log(`[Brevo] Combined Confirmation SUCCESS! Message ID: ${result.messageId}`);
            return true;
        } else {
            const errorText = await response.text();
            console.error('[Brevo] API Error:', errorText);
            return false;
        }

    } catch (error) {
        console.error(`[Brevo Exception] ${error.message}`);
        return false;
    }
};

module.exports = { sendInvoiceEmails };
