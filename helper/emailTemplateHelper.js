/**
 * Delta Safari - Universal Mailjet & SMTP Responsive Email Template Generator
 * Primary Accent Color: #2196f3 (Electric Blue) strictly used across all templates.
 * Fully optimized for Mobile & Desktop email clients (Gmail, Apple Mail, Outlook, Samsung Mail).
 */

const APP_NAME = process.env.APP_NAME || "Delta Safari";
const BRAND_COLOR = "#2196f3";
const BRAND_LIGHT_BG = "#e3f2fd";
const BRAND_BORDER = "#90caf9";

/**
 * Base Email Wrapper with True Mobile-First Responsive Structure
 */
const wrapInBaseTemplate = (title, preheader, bodyContent) => {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="x-apple-disable-message-reformatting">
    <meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
    <title>${title}</title>
    <!--[if mso]>
    <style type="text/css">
        body, table, td { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif !important; }
    </style>
    <![endif]-->
    <style type="text/css">
        /* Client-specific Resets */
        body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-collapse: collapse; }
        img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
        
        body {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            background-color: #f1f5f9;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            color: #1e293b;
        }

        /* Default Desktop Styles */
        .email-container {
            max-width: 600px;
            width: 100%;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            border: 1px solid #e2e8f0;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        .header {
            padding: 24px 28px 18px 28px;
            text-align: center;
            background-color: #ffffff;
            border-bottom: 1px solid #f1f5f9;
        }
        .header-logo {
            font-size: 24px;
            font-weight: 800;
            color: #0f172a;
            letter-spacing: -0.5px;
            text-decoration: none;
        }
        .header-logo span {
            color: ${BRAND_COLOR};
        }
        .body-content {
            padding: 28px 30px;
            background-color: #ffffff;
        }
        .greeting {
            font-size: 20px;
            font-weight: 700;
            color: #0f172a;
            margin-top: 0;
            margin-bottom: 14px;
            line-height: 1.35;
        }
        .paragraph {
            font-size: 14.5px;
            line-height: 1.6;
            color: #475569;
            margin-top: 0;
            margin-bottom: 18px;
        }
        .card-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 18px 20px;
            margin-bottom: 20px;
        }
        .footer {
            padding: 22px 28px;
            background-color: #f8fafc;
            border-top: 1px solid #e2e8f0;
            text-align: center;
            font-size: 12px;
            color: #94a3b8;
            line-height: 1.5;
        }
        .footer a {
            color: ${BRAND_COLOR};
            text-decoration: none;
        }

        /* Mobile Responsive Adjustments (Phones < 600px) */
        @media only screen and (max-width: 600px) {
            .outer-cell {
                padding: 6px 4px !important;
            }
            .email-container {
                width: 100% !important;
                max-width: 100% !important;
                border-radius: 8px !important;
            }
            .header {
                padding: 18px 16px 14px 16px !important;
            }
            .header-logo {
                font-size: 21px !important;
            }
            .body-content {
                padding: 18px 14px !important;
            }
            .greeting {
                font-size: 17.5px !important;
                line-height: 1.35 !important;
                margin-bottom: 10px !important;
            }
            .paragraph {
                font-size: 13.5px !important;
                line-height: 1.5 !important;
                margin-bottom: 14px !important;
            }
            .card-box {
                padding: 14px 12px !important;
                margin-bottom: 16px !important;
                border-radius: 10px !important;
            }
            .stack-col {
                display: block !important;
                width: 100% !important;
                max-width: 100% !important;
                box-sizing: border-box !important;
                text-align: left !important;
            }
            .stack-col-right {
                text-align: left !important;
                border-top: 1px dashed #e2e8f0 !important;
                padding-top: 12px !important;
                margin-top: 12px !important;
            }
            .hide-on-mobile {
                display: none !important;
                width: 0 !important;
                height: 0 !important;
                overflow: hidden !important;
                padding: 0 !important;
                font-size: 0 !important;
                line-height: 0 !important;
            }
            .show-on-mobile {
                display: block !important;
            }
            .cta-btn {
                display: block !important;
                width: 100% !important;
                box-sizing: border-box !important;
                padding: 14px 12px !important;
                font-size: 13.5px !important;
                text-align: center !important;
            }
            .otp-digits {
                letter-spacing: 5px !important;
                font-size: 24px !important;
                padding: 8px 16px !important;
            }
            .footer {
                padding: 18px 12px !important;
                font-size: 11.5px !important;
            }
            .table-cell-mobile {
                padding: 8px 8px !important;
                font-size: 12px !important;
            }
        }
    </style>
</head>
<body style="margin: 0; padding: 0; width: 100% !important; background-color: #f1f5f9; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
    <!-- Hidden Preheader for email clients inbox snippet -->
    <div style="display: none; max-height: 0px; overflow: hidden; font-size: 1px; line-height: 1px; color: #fff; opacity: 0; mso-hide: all;">
        ${preheader || title}
        &zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;
    </div>

    <!-- Outer Wrapper Table -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f1f5f9; width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" class="outer-cell" style="padding: 24px 10px;">
                <!--[if (gte mso 9)|(IE)]>
                <table role="presentation" align="center" border="0" cellspacing="0" cellpadding="0" width="600">
                <tr>
                <td>
                <![endif]-->
                <table role="presentation" class="email-container" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; width: 100%; margin: 0 auto; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); border-collapse: collapse;">
                    <tr>
                        <td style="height: 5px; background-color: ${BRAND_COLOR}; line-height: 5px; font-size: 5px;">&nbsp;</td>
                    </tr>
                    <tr>
                        <td class="header" style="padding: 22px 24px 16px 24px; text-align: center; background-color: #ffffff; border-bottom: 1px solid #f1f5f9;">
                            <div class="header-logo" style="font-size: 23px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; text-decoration: none;">
                                Delta <span style="color: ${BRAND_COLOR};">Safari</span>
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td class="body-content" style="padding: 26px 26px; background-color: #ffffff;">
                            ${bodyContent}
                        </td>
                    </tr>
                    <tr>
                        <td class="footer" style="padding: 20px 24px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8; line-height: 1.5;">
                            <p style="margin: 0 0 6px 0; color: #64748b;">Need assistance? Contact our travel desk at <a href="mailto:support@deltasafari.com" style="color: ${BRAND_COLOR}; text-decoration: none; word-break: break-all;">support@deltasafari.com</a></p>
                            <p style="margin: 0; color: #94a3b8;">&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
                        </td>
                    </tr>
                </table>
                <!--[if (gte mso 9)|(IE)]>
                </td>
                </tr>
                </table>
                <![endif]-->
            </td>
        </tr>
    </table>
</body>
</html>`;
};

/**
 * 1. Register OTP Email Template
 */
const buildRegisterOtpHtml = (otp, userName = "Valued Traveler") => {
  const content = `
    <h2 class="greeting">Verify Your Registration</h2>
    <p class="paragraph">Hello <strong>${userName}</strong>,</p>
    <p class="paragraph">Welcome to <strong>Delta Safari</strong> — your premier travel partner for exclusive tours, custom packages, and wildlife safaris!</p>
    <p class="paragraph">Please enter the One-Time Password (OTP) below to complete your email verification and activate your account:</p>
    
    <div style="background-color: ${BRAND_LIGHT_BG}; border: 1px solid ${BRAND_BORDER}; border-radius: 12px; padding: 20px; text-align: center; margin: 22px 0;">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: ${BRAND_COLOR}; margin-bottom: 10px;">Your Verification Code</div>
        <div class="otp-digits" style="display: inline-block; letter-spacing: 8px; font-size: 30px; font-weight: 800; color: #ffffff; background-color: ${BRAND_COLOR}; padding: 10px 22px; border-radius: 8px; box-shadow: 0 2px 4px rgba(33, 150, 243, 0.3);">${otp}</div>
        <p style="font-size: 11.5px; color: #64748b; margin-top: 12px; margin-bottom: 0;">This OTP code is valid for 10 minutes. Do not share this code with anyone.</p>
    </div>

    <p class="paragraph">If you did not request this registration, please ignore this email.</p>
  `;
  return wrapInBaseTemplate("Register OTP - Delta Safari", "Verify your Delta Safari account", content);
};

/**
 * 2. Forgot / Reset Password OTP Email Template
 */
const buildForgotPasswordOtpHtml = (otp, userName = "Valued Traveler") => {
  const content = `
    <h2 class="greeting">Reset Your Password</h2>
    <p class="paragraph">Hello <strong>${userName}</strong>,</p>
    <p class="paragraph">We received a request to reset your password for your <strong>Delta Safari</strong> account.</p>
    <p class="paragraph">Use the One-Time Password (OTP) below to verify your identity and set a new password:</p>
    
    <div style="background-color: ${BRAND_LIGHT_BG}; border: 1px solid ${BRAND_BORDER}; border-radius: 12px; padding: 20px; text-align: center; margin: 22px 0;">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: ${BRAND_COLOR}; margin-bottom: 10px;">Password Reset Code</div>
        <div class="otp-digits" style="display: inline-block; letter-spacing: 8px; font-size: 30px; font-weight: 800; color: #ffffff; background-color: ${BRAND_COLOR}; padding: 10px 22px; border-radius: 8px; box-shadow: 0 2px 4px rgba(33, 150, 243, 0.3);">${otp}</div>
        <p style="font-size: 11.5px; color: #64748b; margin-top: 12px; margin-bottom: 0;">This OTP is valid for 10 minutes. If you did not initiate a password reset, please secure your account immediately.</p>
    </div>

    <p class="paragraph">If you didn't request a password reset, you can safely ignore this email.</p>
  `;
  return wrapInBaseTemplate("Reset Password - Delta Safari", "Your password reset OTP code", content);
};

/**
 * 3. Login OTP Email Template
 */
const buildLoginOtpHtml = (otp, userName = "Valued Traveler") => {
  const content = `
    <h2 class="greeting">Secure Login Code</h2>
    <p class="paragraph">Hello <strong>${userName}</strong>,</p>
    <p class="paragraph">Use the One-Time Password (OTP) below to complete your login to <strong>Delta Safari</strong>:</p>
    
    <div style="background-color: ${BRAND_LIGHT_BG}; border: 1px solid ${BRAND_BORDER}; border-radius: 12px; padding: 20px; text-align: center; margin: 22px 0;">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: ${BRAND_COLOR}; margin-bottom: 10px;">Login Verification Code</div>
        <div class="otp-digits" style="display: inline-block; letter-spacing: 8px; font-size: 30px; font-weight: 800; color: #ffffff; background-color: ${BRAND_COLOR}; padding: 10px 22px; border-radius: 8px; box-shadow: 0 2px 4px rgba(33, 150, 243, 0.3);">${otp}</div>
        <p style="font-size: 11.5px; color: #64748b; margin-top: 12px; margin-bottom: 0;">This OTP code will expire shortly. Do not share it with anyone.</p>
    </div>
  `;
  return wrapInBaseTemplate("Login Verification - Delta Safari", "Your Delta Safari login code", content);
};

/**
 * 4. Booking Confirmation Email Template
 */
const buildBookingConfirmationHtml = (booking, userName = "Valued Traveler") => {
  const bookingId = booking.id || booking.booking_id || `BK-${Date.now().toString().slice(-6)}`;
  const packageName = booking.package_name || booking.title || booking.destination || "Custom Safari Package";
  const travelDate = booking.travel_date || booking.departure_date || "Confirmed Schedule";
  const passengers = booking.passengers || booking.adults || booking.group_size || "1 Traveler";
  const amount = booking.amount || booking.price || booking.total_price ? `₹${Number(booking.amount || booking.price || booking.total_price).toLocaleString('en-IN')}` : "Custom Quote";

  const content = `
    <div style="text-align: center; margin-bottom: 20px;">
        <span style="display: inline-block; background-color: #dcfce7; color: #15803d; border: 1px solid #86efac; font-size: 11.5px; font-weight: 800; padding: 5px 14px; border-radius: 20px; text-transform: uppercase;">✓ Booking Confirmed</span>
    </div>
    <h2 class="greeting" style="text-align: center;">Booking Request Received!</h2>
    <p class="paragraph" style="text-align: center;">Thank you <strong>${userName}</strong>! We have successfully received your tour booking request with Delta Safari.</p>
    
    <div class="card-box">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; font-size: 13.5px;">
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 9px 0; color: #64748b; font-weight: 500; width: 44%;">Booking Reference:</td>
                <td style="padding: 9px 0; color: ${BRAND_COLOR}; font-weight: 800; text-align: right; width: 56%;">#${bookingId}</td>
            </tr>
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 9px 0; color: #64748b; font-weight: 500; width: 44%;">Package Name:</td>
                <td style="padding: 9px 0; color: #0f172a; font-weight: 700; text-align: right; width: 56%; word-break: break-word;">${packageName}</td>
            </tr>
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 9px 0; color: #64748b; font-weight: 500; width: 44%;">Travel Date:</td>
                <td style="padding: 9px 0; color: #0f172a; font-weight: 700; text-align: right; width: 56%;">${travelDate}</td>
            </tr>
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 9px 0; color: #64748b; font-weight: 500; width: 44%;">Travelers:</td>
                <td style="padding: 9px 0; color: #0f172a; font-weight: 700; text-align: right; width: 56%;">${passengers}</td>
            </tr>
            <tr>
                <td style="padding: 9px 0; color: #64748b; font-weight: 500; width: 44%;">Total Amount:</td>
                <td style="padding: 9px 0; color: ${BRAND_COLOR}; font-weight: 800; font-size: 15.5px; text-align: right; width: 56%;">${amount}</td>
            </tr>
        </table>
    </div>

    <div style="background-color: ${BRAND_LIGHT_BG}; border: 1px solid ${BRAND_BORDER}; border-radius: 10px; padding: 15px; text-align: center; margin-bottom: 20px;">
        <p style="margin: 0; font-weight: 700; color: ${BRAND_COLOR}; font-size: 13.5px;">Our Travel Operations Desk Will Connect With You Soon</p>
        <p style="margin: 4px 0 0 0; font-size: 12.5px; color: #475569;">A travel expert will reach out to confirm your itinerary and dispatch your final travel voucher.</p>
    </div>
  `;

  return wrapInBaseTemplate("Booking Confirmation - Delta Safari", "Your Delta Safari booking confirmation", content);
};

/**
 * 5. Custom Tour / Lead Enquiry Confirmation Email Template
 */
const buildCustomEnquiryConfirmationHtml = (enquiry, userName = "Valued Client") => {
  const enquiryId = enquiry.id || enquiry.enquiry_id || `ENQ-${Date.now().toString().slice(-6)}`;
  const destination = enquiry.destination || enquiry.to_destination || "Sundarban Delta Safari";
  const duration = enquiry.duration || enquiry.travel_duration || "Custom Tour";
  const travelers = enquiry.travelers || enquiry.group_size || enquiry.adults || "1+ Person(s)";

  const content = `
    <div style="text-align: center; margin-bottom: 20px;">
        <span style="display: inline-block; background-color: ${BRAND_LIGHT_BG}; color: ${BRAND_COLOR}; border: 1px solid ${BRAND_BORDER}; font-size: 11.5px; font-weight: 800; padding: 5px 14px; border-radius: 20px; text-transform: uppercase;">Enquiry Received</span>
    </div>
    <h2 class="greeting" style="text-align: center;">Custom Tour Request Received!</h2>
    <p class="paragraph" style="text-align: center;">Hello <strong>${userName}</strong>, thank you for reaching out to Delta Safari! Our travel curator will design a customized itinerary for your trip.</p>
    
    <div class="card-box">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; font-size: 13.5px;">
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 9px 0; color: #64748b; font-weight: 500; width: 44%;">Enquiry Reference:</td>
                <td style="padding: 9px 0; color: ${BRAND_COLOR}; font-weight: 800; text-align: right; width: 56%;">#${enquiryId}</td>
            </tr>
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 9px 0; color: #64748b; font-weight: 500; width: 44%;">Destination:</td>
                <td style="padding: 9px 0; color: #0f172a; font-weight: 700; text-align: right; width: 56%; word-break: break-word;">${destination}</td>
            </tr>
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 9px 0; color: #64748b; font-weight: 500; width: 44%;">Tour Duration:</td>
                <td style="padding: 9px 0; color: #0f172a; font-weight: 700; text-align: right; width: 56%;">${duration}</td>
            </tr>
            <tr>
                <td style="padding: 9px 0; color: #64748b; font-weight: 500; width: 44%;">Group Size:</td>
                <td style="padding: 9px 0; color: #0f172a; font-weight: 700; text-align: right; width: 56%;">${travelers}</td>
            </tr>
        </table>
    </div>

    <div style="background-color: ${BRAND_LIGHT_BG}; border: 1px solid ${BRAND_BORDER}; border-radius: 10px; padding: 15px; text-align: center;">
        <p style="margin: 0; font-weight: 700; color: ${BRAND_COLOR}; font-size: 13.5px;">Personalized Quote Under Preparation</p>
        <p style="margin: 4px 0 0 0; font-size: 12.5px; color: #475569;">We will review your preferences and get in touch with you with a detailed itinerary and quotation within 24 hours.</p>
    </div>
  `;

  return wrapInBaseTemplate("Custom Holiday Enquiry - Delta Safari", "Your custom safari itinerary request", content);
};

/**
 * URL-safe token encoder for booking invoice downloads.
 * Obfuscates internal numeric booking ID or invoice number into an encoded token.
 */
const encodeInvoiceToken = (id) => {
  if (!id) return '';
  const raw = `DS_${id}`;
  return Buffer.from(raw).toString('base64url');
};

/**
 * URL-safe token decoder.
 */
const decodeInvoiceToken = (token) => {
  if (!token) return '';
  try {
    const decoded = Buffer.from(String(token), 'base64url').toString('utf8');
    const match = decoded.match(/^(?:DS|INV|BKG)_([a-zA-Z0-9\-_]+)$/);
    if (match) return match[1];
    if (!isNaN(decoded) || decoded.startsWith('INV-')) return decoded;
  } catch (e) {}
  return token;
};

/**
 * 6. Official Tax Invoice & Paid Booking Confirmation Email Template
 * Sent to BOTH Logged-in User and Admin upon online payment confirmation.
 */
const buildInvoiceEmailHtml = (booking, userName = "Valued Traveler", isForAdmin = false) => {
  const bookingId = booking.id || booking.bookings_id || `BK-${Date.now().toString().slice(-6)}`;
  const invoiceNumber = booking.invoice_number || `DS-INV-${new Date().getFullYear()}-${String(bookingId).padStart(5, '0')}`;
  const packageName = booking.package_title || booking.title || booking.package_name || "Delta Safari Tour Package";
  const travelDate = booking.departure_date ? new Date(booking.departure_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : (booking.travel_date || "Scheduled Date");
  const durationText = booking.duration_days ? `${booking.duration_nights || Math.max(0, booking.duration_days - 1)} Nights / ${booking.duration_days} Days` : "Custom Duration";
  const travelersCount = booking.total_travelers || 1;
  const unitPrice = Number(booking.actual_price || (booking.total_cost / Math.max(1, travelersCount)) || 0);
  const totalAmount = Number(booking.total_cost || (unitPrice * travelersCount) || 0);
  const formattedDate = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });

  // URL-safe encoded invoice token
  const encodedToken = encodeInvoiceToken(bookingId);

  // Determine domain based on origin platform
  const platform = String(booking.platform || '').toLowerCase();
  let domain = 'https://deltasafari.in';

  if (platform.includes('sundarban')) {
      if (booking.domain) {
          domain = String(booking.domain).replace(/\/+$/, '');
      } else if (booking.site_url) {
          domain = String(booking.site_url).replace(/\/+$/, '');
      } else if (process.env.SUNDARBAN_DOMAIN) {
          domain = process.env.SUNDARBAN_DOMAIN.replace(/\/+$/, '');
      } else if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
          domain = 'http://localhost/sundarban-deltasafari';
      } else {
          domain = 'https://sundarbandeltasafari.com';
      }
  } else {
      if (booking.domain && !booking.domain.includes('localhost')) {
          domain = String(booking.domain).replace(/\/+$/, '');
      } else {
          domain = (process.env.DELTASAFARI_DOMAIN || 'https://deltasafari.in').replace(/\/+$/, '');
      }
  }

  const invoiceDownloadUrl = `${domain}/booking/invoice/${encodedToken}`;

  const adminHeaderNotice = isForAdmin ? `
    <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 12px 14px; margin-bottom: 18px; text-align: center;">
        <span style="color: #065f46; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
            🔔 Admin Operations Notice — New Paid Online Booking
        </span>
        <p style="margin: 4px 0 0 0; font-size: 11.5px; color: #047857;">Payment verified and deposited. Record is updated in Admin Panel.</p>
    </div>
  ` : '';

  const content = `
    ${adminHeaderNotice}
    <div style="text-align: center; margin-bottom: 16px;">
        <span style="background-color: #dcfce7; color: #15803d; border: 1px solid #86efac; font-size: 11.5px; font-weight: 800; padding: 5px 14px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-block;">
            ✓ Payment Received &amp; Booking Confirmed
        </span>
    </div>
    
    <h2 class="greeting" style="text-align: center;">
        ${isForAdmin ? `New Online Booking Paid: #${bookingId}` : `Thank You for Your Booking, ${userName}!`}
    </h2>
    <p class="paragraph" style="text-align: center;">
        ${isForAdmin 
            ? `A direct payment has been processed online. Below is the official tax invoice & reservation dossier.`
            : `Your holiday reservation with Delta Safari has been successfully paid and confirmed. Your official booking invoice is attached below.`
        }
    </p>

    <!-- INVOICE HEADER BOX (STACKS ON MOBILE) -->
    <div class="card-box" style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse;">
            <tr>
                <td class="stack-col" style="vertical-align: top; width: 50%;">
                    <div style="font-size: 10.5px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Official Tax Invoice</div>
                    <div style="font-size: 17px; font-weight: 800; color: #0f172a; margin-top: 2px;">${invoiceNumber}</div>
                    <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Booking Ref: <strong>#${bookingId}</strong></div>
                    <div style="font-size: 12px; color: #64748b;">Date: <strong>${formattedDate}</strong></div>
                </td>
                <td class="stack-col stack-col-right" style="vertical-align: top; width: 50%; text-align: right; word-break: break-word;">
                    <div style="font-size: 10.5px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Billed To</div>
                    <div style="font-size: 14.5px; font-weight: 700; color: #0f172a; margin-top: 2px;">${booking.customer_name || userName}</div>
                    ${booking.customer_phone ? `<div style="font-size: 12px; color: #64748b; margin-top: 2px;"><a href="tel:${booking.customer_phone}" style="color: #64748b; text-decoration: none;">${booking.customer_phone}</a></div>` : ''}
                    ${booking.customer_email ? `<div style="font-size: 12px; color: #64748b; word-break: break-all;"><a href="mailto:${booking.customer_email}" style="color: ${BRAND_COLOR}; text-decoration: none;">${booking.customer_email}</a></div>` : ''}
                </td>
            </tr>
        </table>
    </div>

    <!-- TOUR PACKAGE & ITINERARY DOSSIER -->
    <div class="card-box" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px; margin-bottom: 20px;">
        <div style="font-size: 11.5px; font-weight: 800; color: ${BRAND_COLOR}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
            Tour Reservation Details
        </div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 42%; vertical-align: top;">Package Name:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; text-align: right; width: 58%; word-break: break-word;">${packageName}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 42%; vertical-align: top;">Travel Date:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; text-align: right; width: 58%;">${travelDate}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 42%; vertical-align: top;">Duration:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 600; text-align: right; width: 58%;">${durationText}</td>
            </tr>
            <tr>
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 42%; vertical-align: top;">Travelers Count:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; text-align: right; width: 58%;">${travelersCount} Person(s)</td>
            </tr>
        </table>
    </div>

    <!-- REGISTERED TRAVELERS (RESPONSIVE TABLE) -->
    ${(() => {
        try {
            const rawTravelers = booking.travelers ? (typeof booking.travelers === 'string' ? JSON.parse(booking.travelers) : booking.travelers) : [];
            if (Array.isArray(rawTravelers) && rawTravelers.length > 0) {
                return `
                <div class="card-box" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
                    <div style="font-size: 11.5px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
                        Registered Travelers Details
                    </div>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; font-size: 12.5px;">
                        <thead>
                            <tr style="background-color: #f1f5f9; text-align: left; border-bottom: 1px solid #e2e8f0;">
                                <th style="padding: 8px 10px; color: #475569; font-weight: 700; width: 28px;">#</th>
                                <th style="padding: 8px 10px; color: #475569; font-weight: 700;">Full Name</th>
                                <th class="hide-on-mobile" style="padding: 8px 10px; color: #475569; font-weight: 700; text-align: center;">Age</th>
                                <th class="hide-on-mobile" style="padding: 8px 10px; color: #475569; font-weight: 700; text-align: center;">Gender</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rawTravelers.map((t, idx) => `
                                <tr style="border-bottom: 1px solid #e2e8f0;">
                                    <td style="padding: 8px 10px; color: #64748b; font-weight: 600; vertical-align: top;">${idx + 1}</td>
                                    <td style="padding: 8px 10px; color: #0f172a; font-weight: 600; vertical-align: top; word-break: break-word;">
                                        ${t.name || ('Traveler ' + (idx + 1))}
                                        <div class="show-on-mobile" style="display: none; font-size: 11px; color: #64748b; font-weight: 400; margin-top: 2px;">
                                            Age: ${t.age || '-'} &bull; ${t.gender || '-'}
                                        </div>
                                    </td>
                                    <td class="hide-on-mobile" style="padding: 8px 10px; text-align: center; color: #0f172a; vertical-align: top;">${t.age || '-'}</td>
                                    <td class="hide-on-mobile" style="padding: 8px 10px; text-align: center; color: #0f172a; vertical-align: top;">${t.gender || '-'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                `;
            }
        } catch (e) {}
        return '';
    })()}

    <!-- ITEMIZED BILLING BREAKDOWN (RESPONSIVE TABLE) -->
    <div class="card-box" style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin-bottom: 20px; padding: 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <thead>
                <tr style="background-color: #f1f5f9; text-align: left;">
                    <th style="padding: 10px 14px; font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase;">Description</th>
                    <th class="hide-on-mobile" style="padding: 10px 12px; font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase; text-align: center;">Qty</th>
                    <th class="hide-on-mobile" style="padding: 10px 12px; font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase; text-align: right;">Rate</th>
                    <th style="padding: 10px 14px; font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase; text-align: right;">Amount</th>
                </tr>
            </thead>
            <tbody>
                <tr style="border-bottom: 1px solid #f1f5f9;">
                    <td style="padding: 12px 14px; color: #0f172a; font-weight: 600; vertical-align: top;">
                        ${packageName}
                        <div style="font-size: 11px; color: #64748b; font-weight: 400; margin-top: 2px;">Includes Stay, Boat Safari, Permits, Gourmet Dining &amp; Guide</div>
                        <div class="show-on-mobile" style="display: none; font-size: 11.5px; color: ${BRAND_COLOR}; font-weight: 600; margin-top: 4px;">
                            ${travelersCount} Person(s) &times; ₹${unitPrice.toLocaleString('en-IN')}
                        </div>
                    </td>
                    <td class="hide-on-mobile" style="padding: 12px; text-align: center; color: #0f172a; vertical-align: top;">${travelersCount}</td>
                    <td class="hide-on-mobile" style="padding: 12px; text-align: right; color: #0f172a; vertical-align: top; white-space: nowrap;">₹${unitPrice.toLocaleString('en-IN')}</td>
                    <td style="padding: 12px 14px; text-align: right; color: #0f172a; font-weight: 700; vertical-align: top; white-space: nowrap;">₹${totalAmount.toLocaleString('en-IN')}</td>
                </tr>
                <tr>
                    <td colspan="3" class="table-subtotal-label" style="padding: 9px 14px; text-align: right; color: #64748b; font-size: 12px;">Taxes &amp; Service Fees (Included):</td>
                    <td style="padding: 9px 14px; text-align: right; color: #64748b; font-size: 12px; white-space: nowrap;">₹0.00</td>
                </tr>
                <tr style="background-color: #f8fafc; border-top: 2px solid #e2e8f0;">
                    <td colspan="3" class="table-total-label" style="padding: 12px 14px; text-align: right; font-weight: 800; color: #0f172a; font-size: 14.5px;">Total Paid:</td>
                    <td style="padding: 12px 14px; text-align: right; font-weight: 800; color: ${BRAND_COLOR}; font-size: 16.5px; white-space: nowrap;">
                        ₹${totalAmount.toLocaleString('en-IN')}
                    </td>
                </tr>
            </tbody>
        </table>
    </div>

    <!-- PAYMENT STATUS (CONFIRMED) -->
    <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 14px 16px; margin-bottom: 20px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <tr>
                <td style="color: #166534; font-weight: 600; width: 45%;">Payment Mode:</td>
                <td style="color: #166534; font-weight: 700; text-align: right; width: 55%;">Prepaid Online</td>
            </tr>
            <tr>
                <td style="color: #166534; font-weight: 600; padding-top: 4px; width: 45%;">Payment Status:</td>
                <td style="color: #15803d; font-weight: 800; text-align: right; padding-top: 4px; width: 55%;">✓ COMPLETED &amp; SETTLED</td>
            </tr>
        </table>
    </div>

    <!-- BANK DETAILS & TERMS -->
    <div class="card-box" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px; font-size: 12px; line-height: 1.5;">
        <div style="margin-bottom: 8px;">
            <strong style="color: #0f172a;">Official Bank Details:</strong><br>
            <span style="color: #475569;">STATE BANK OF INDIA ; A/C Holder: SANDIP HALDER</span><br>
            <span style="color: #475569;">A/C NO: 34193984830 ; IFSC: SBIN0011367</span>
        </div>
        <div>
            <strong style="color: #0f172a;">Essential Expedition Terms:</strong>
            <ul style="margin: 4px 0 0 0; padding-left: 18px; color: #64748b; font-size: 11.5px;">
                <li>The itinerary is subject to weather/tidal modifications for safety.</li>
                <li>Rest of due amount (if any) is payable to tour manager on day one.</li>
                <li>Please carry an original Govt Photo ID (Aadhaar / Passport) for tiger reserve permits.</li>
            </ul>
        </div>
    </div>

    <!-- VIEW & DOWNLOAD INVOICE BUTTON (FULL WIDTH ON MOBILE) -->
    <div style="text-align: center; margin-bottom: 22px;">
        <a href="${invoiceDownloadUrl}" target="_blank" class="cta-btn" style="display: inline-block; background-color: #0f172a; color: #ffffff; padding: 13px 28px; border-radius: 8px; font-size: 13.5px; font-weight: 700; text-decoration: none; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.2); word-break: break-word;">
            📄 View &amp; Download Official Tax Invoice (PDF)
        </a>
    </div>

    <!-- SUPPORT / CONTACT FOOTER -->
    <div style="background-color: ${BRAND_LIGHT_BG}; border: 1px solid ${BRAND_BORDER}; border-radius: 10px; padding: 15px; text-align: center;">
        <p style="margin: 0; font-weight: 700; color: ${BRAND_COLOR}; font-size: 13.5px;">DELTA SAFARI — Guest Expedition Support Desk</p>
        <p style="margin: 5px 0 0 0; font-size: 12px; color: #475569; line-height: 1.5; word-break: break-word;">
            Canning, Herobhanga, South 24 Parganas - 743329 | MSME: UDYAM-WB-18-0109198<br>
            Questions? Call us at <a href="tel:+917029533240" style="color: #0f172a; text-decoration: none; font-weight: 700;">+91 7029533240</a> &amp; <a href="tel:+916297603562" style="color: #0f172a; text-decoration: none; font-weight: 700;">+91 6297603562</a><br>
            or email <a href="mailto:sundarban.deltasafari@gmail.com" style="color: ${BRAND_COLOR}; text-decoration: none; font-weight: 600; word-break: break-all;">sundarban.deltasafari@gmail.com</a>
        </p>
    </div>
  `;

  const emailSubject = isForAdmin 
    ? `[PAID BOOKING] #${bookingId} Invoice - ${packageName} (₹${totalAmount.toLocaleString('en-IN')})` 
    : `Invoice & Booking Confirmation #${bookingId} - ${packageName} | Delta Safari`;

  return wrapInBaseTemplate(emailSubject, `Booking Confirmation & Invoice #${invoiceNumber}`, content);
};

/**
 * 7. Admin-Only Booking Enquiry Request Email Template
 */
const buildAdminBookingInquiryHtml = (booking) => {
  const bookingId = booking.id || booking.bookings_id || `INQ-${Date.now().toString().slice(-6)}`;
  const packageName = booking.package_title || booking.title || booking.package_name || "Delta Safari Tour Package";
  const travelDate = booking.departure_date ? new Date(booking.departure_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : (booking.travel_date || "Flexible / Not Specified");
  const travelersCount = booking.total_travelers || 1;
  const estimatedCost = booking.total_cost ? `₹${Number(booking.total_cost).toLocaleString('en-IN')}` : "Quote Request";
  const formattedDate = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const content = `
    <div style="text-align: center; margin-bottom: 16px;">
        <span style="background-color: #fef3c7; color: #92400e; border: 1px solid #fde68a; font-size: 11.5px; font-weight: 800; padding: 5px 14px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-block;">
            📩 New Booking Form Enquiry (Admin Copy)
        </span>
    </div>
    
    <h2 class="greeting" style="text-align: center;">New Booking Reservation Request</h2>
    <p class="paragraph" style="text-align: center;">
        A customer has submitted a booking enquiry form on the website. Please review the details and reach out to confirm their reservation.
    </p>

    <!-- CLIENT DETAILS CARD -->
    <div class="card-box">
        <div style="font-size: 11.5px; font-weight: 800; color: ${BRAND_COLOR}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
            Client Information
        </div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 44%;">Client Full Name:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; text-align: right; width: 56%;">${booking.customer_name || 'N/A'}</td>
            </tr>
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 44%;">Phone Number:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 600; text-align: right; width: 56%;"><a href="tel:${booking.customer_phone}" style="color: #0f172a; text-decoration: none;">${booking.customer_phone || 'N/A'}</a></td>
            </tr>
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 44%;">Email Address:</td>
                <td style="padding: 8px 0; text-align: right; width: 56%; word-break: break-all;"><a href="mailto:${booking.customer_email}" style="color: ${BRAND_COLOR}; text-decoration: none;">${booking.customer_email || 'N/A'}</a></td>
            </tr>
            <tr>
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 44%;">Submission Date:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 600; text-align: right; width: 56%;">${formattedDate}</td>
            </tr>
        </table>
    </div>

    <!-- PACKAGE PREFERENCES -->
    <div class="card-box">
        <div style="font-size: 11.5px; font-weight: 800; color: ${BRAND_COLOR}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
            Requested Package &amp; Dates
        </div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 44%;">Package Name:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; text-align: right; width: 56%; word-break: break-word;">${packageName}</td>
            </tr>
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 44%;">Departure Date:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; text-align: right; width: 56%;">${travelDate}</td>
            </tr>
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 44%;">Travelers:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; text-align: right; width: 56%;">${travelersCount} Person(s)</td>
            </tr>
            <tr style="border-bottom: 1px dashed #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 44%;">Estimated Amount:</td>
                <td style="padding: 8px 0; color: ${BRAND_COLOR}; font-weight: 800; font-size: 14.5px; text-align: right; width: 56%;">${estimatedCost}</td>
            </tr>
            <tr>
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 44%;">Payment Status:</td>
                <td style="padding: 8px 0; color: #d97706; font-weight: 700; text-align: right; width: 56%;">Pending Confirmation (Inquiry)</td>
            </tr>
        </table>
    </div>

    ${booking.customer_comment ? `
    <div style="background-color: #fffbeb; border: 1px solid #fef3c7; border-radius: 10px; padding: 14px; margin-bottom: 20px;">
        <strong style="color: #92400e; font-size: 11.5px; text-transform: uppercase; display: block; margin-bottom: 4px;">Customer Special Requests / Notes:</strong>
        <p style="margin: 0; font-size: 12.5px; color: #78350f; line-height: 1.5;">${booking.customer_comment}</p>
    </div>` : ''}

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; text-align: center;">
        <p style="margin: 0; font-size: 12px; color: #475569;">
            This booking inquiry is logged in the Admin Panel. Open your Admin dashboard to review, contact the client, or update reservation status.
        </p>
    </div>
  `;

  return wrapInBaseTemplate(`[NEW BOOKING INQUIRY] #${bookingId} - ${packageName} (${booking.customer_name})`, "New website booking inquiry request", content);
};

/**
 * 8. Query Booking / Safari Reservation Request Email Template
 * Sent to Customer & Admin when a user submits a Query Booking / Reserve Safari & Pay on Boarding (UNPAID).
 * FULLY RESPONSIVE FOR MOBILE CLIENTS.
 */
const buildQueryBookingEmailHtml = (booking, userName = "Valued Traveler", isForAdmin = false) => {
  const bookingId = booking.id || booking.bookings_id || `BK-${Date.now().toString().slice(-6)}`;
  const invoiceNumber = booking.invoice_number || `REQ-${bookingId}`;
  const packageName = booking.package_title || booking.title || booking.package_name || "Sundarban Delta Safari";
  const travelDate = booking.departure_date ? new Date(booking.departure_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : "Scheduled Date";
  const travelersCount = booking.total_travelers || 1;
  const durationText = booking.duration_days ? `${booking.duration_days} Days / ${booking.duration_nights || Math.max(0, booking.duration_days - 1)} Nights` : "Guided Safari";
  const totalAmount = Number(booking.total_cost || 0);
  const formattedDate = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });

  let domain = 'https://sundarbandeltasafari.com';
  if (booking.platform === 'sundarban-deltasafari' || !booking.platform) {
      if (booking.domain) {
          domain = String(booking.domain).replace(/\/+$/, '');
      } else if (booking.site_url) {
          domain = String(booking.site_url).replace(/\/+$/, '');
      } else if (process.env.SUNDARBAN_DOMAIN) {
          domain = process.env.SUNDARBAN_DOMAIN.replace(/\/+$/, '');
      } else if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
          domain = 'http://localhost/sundarban-deltasafari';
      }
  }

  const trackingUrl = `${domain}/my-bookings`;

  const adminHeaderNotice = isForAdmin ? `
    <div style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 12px 14px; margin-bottom: 18px; text-align: center;">
        <span style="color: #92400e; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
            🔔 Admin Notice — New Query Booking / Safari Reservation (Unpaid)
        </span>
        <p style="margin: 4px 0 0 0; font-size: 11.5px; color: #b45309;">No payment has been collected yet. Please follow up with guest to confirm travel date & arrange boarding payment.</p>
    </div>
  ` : '';

  const content = `
    ${adminHeaderNotice}
    <div style="text-align: center; margin-bottom: 16px;">
        <span style="background-color: #fef3c7; color: #b45309; border: 1px solid #fde68a; font-size: 11.5px; font-weight: 800; padding: 5px 14px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-block;">
            📋 Safari Reservation Query Received
        </span>
    </div>
    
    <h2 class="greeting" style="text-align: center;">
        ${isForAdmin ? `New Query Booking: #${bookingId}` : `Safari Reservation Request Received, ${userName}!`}
    </h2>
    <p class="paragraph" style="text-align: center;">
        ${isForAdmin 
            ? `A new safari reservation query has been submitted via website. Below are the travel and guest details.`
            : `Thank you for your safari reservation request with Delta Safari! We have received your booking details and our travel operations team has registered your reservation.`
        }
    </p>

    <!-- UNPAID PAYMENT STATUS BANNER -->
    <div style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 12px; padding: 14px 16px; margin-bottom: 20px;">
        <strong style="color: #92400e; font-size: 13px; display: block; margin-bottom: 4px;">📌 Payment Status: Unpaid (Query Booking / Reserve &amp; Pay on Boarding)</strong>
        <p style="margin: 0; font-size: 12px; color: #78350f; line-height: 1.5;">
            No payment has been deducted online. You can settle the tour package cost upon boarding at Godkhali Ferry Ghat or via the direct UPI payment link provided by your tour manager.
        </p>
    </div>

    <!-- RESERVATION HEADER BOX (STACKS ON MOBILE) -->
    <div class="card-box" style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse;">
            <tr>
                <td class="stack-col" style="vertical-align: top; width: 50%;">
                    <div style="font-size: 10.5px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Reservation Reference</div>
                    <div style="font-size: 17px; font-weight: 800; color: #0f172a; margin-top: 2px;">#${bookingId}</div>
                    <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Request ID: <strong>${invoiceNumber}</strong></div>
                    <div style="font-size: 12px; color: #64748b;">Date: <strong>${formattedDate}</strong></div>
                </td>
                <td class="stack-col stack-col-right" style="vertical-align: top; width: 50%; text-align: right; word-break: break-word;">
                    <div style="font-size: 10.5px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Traveler Details</div>
                    <div style="font-size: 14.5px; font-weight: 700; color: #0f172a; margin-top: 2px;">${booking.customer_name || userName}</div>
                    ${booking.customer_phone ? `<div style="font-size: 12px; color: #64748b; margin-top: 2px;"><a href="tel:${booking.customer_phone}" style="color: #64748b; text-decoration: none;">${booking.customer_phone}</a></div>` : ''}
                    ${booking.customer_email ? `<div style="font-size: 12px; color: #64748b; word-break: break-all;"><a href="mailto:${booking.customer_email}" style="color: ${BRAND_COLOR}; text-decoration: none;">${booking.customer_email}</a></div>` : ''}
                </td>
            </tr>
        </table>
    </div>

    <!-- TOUR PACKAGE & ITINERARY DOSSIER -->
    <div class="card-box" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px; margin-bottom: 20px;">
        <div style="font-size: 11.5px; font-weight: 800; color: ${BRAND_COLOR}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
            Requested Tour Itinerary
        </div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 42%; vertical-align: top;">Package Name:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; text-align: right; width: 58%; word-break: break-word;">${packageName}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 42%; vertical-align: top;">Travel Date:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; text-align: right; width: 58%;">${travelDate}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 42%; vertical-align: top;">Duration:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 600; text-align: right; width: 58%;">${durationText}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 42%; vertical-align: top;">Travelers Count:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; text-align: right; width: 58%;">${travelersCount} Person(s)</td>
            </tr>
            <tr>
                <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 42%; vertical-align: top;">Pickup / Reporting:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 600; text-align: right; width: 58%; word-break: break-word;">${booking.customer_comment || 'Godkhali Ferry Ghat'}</td>
            </tr>
        </table>
    </div>

    <!-- ITEMIZED BILLING ESTIMATE (CLEAN 2-COLUMN LAYOUT SAFE FOR ALL SCREENS) -->
    <div class="card-box" style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin-bottom: 20px; padding: 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <thead>
                <tr style="background-color: #f1f5f9; text-align: left;">
                    <th style="padding: 10px 14px; font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase;">Description</th>
                    <th style="padding: 10px 14px; font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase; text-align: right;">Estimated Cost</th>
                </tr>
            </thead>
            <tbody>
                <tr style="border-bottom: 1px solid #f1f5f9;">
                    <td style="padding: 12px 14px; color: #0f172a; font-weight: 600; vertical-align: top;">
                        ${packageName}
                        <div style="font-size: 11.5px; color: #64748b; font-weight: 400; margin-top: 3px;">
                            ${travelersCount} Traveler(s) &bull; Includes Stay, Boat Safari, Forest Permits &amp; Meals
                        </div>
                    </td>
                    <td style="padding: 12px 14px; text-align: right; color: #0f172a; font-weight: 800; font-size: 14.5px; vertical-align: top; white-space: nowrap;">
                        ₹${totalAmount.toLocaleString('en-IN')}
                    </td>
                </tr>
                <tr style="background-color: #f8fafc; border-top: 1px solid #e2e8f0;">
                    <td style="padding: 9px 14px; text-align: right; color: #64748b; font-size: 12px;">Advance Paid Online:</td>
                    <td style="padding: 9px 14px; text-align: right; color: #64748b; font-size: 12px; font-weight: 600; white-space: nowrap;">₹0.00 (Unpaid)</td>
                </tr>
                <tr style="background-color: #fffbeb; border-top: 2px solid #fde68a;">
                    <td style="padding: 12px 14px; text-align: right; font-weight: 800; color: #92400e; font-size: 13.5px;">Total Payable on Boarding:</td>
                    <td style="padding: 12px 14px; text-align: right; font-weight: 800; color: #b45309; font-size: 16px; white-space: nowrap;">
                        ₹${totalAmount.toLocaleString('en-IN')}
                    </td>
                </tr>
            </tbody>
        </table>
    </div>

    <!-- WHAT TO EXPECT NEXT (3 STEPS) -->
    <div class="card-box" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px; margin-bottom: 22px;">
        <div style="font-size: 11.5px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
            What Happens Next:
        </div>
        <div style="font-size: 12.5px; color: #475569; line-height: 1.6;">
            <p style="margin: 0 0 8px 0;"><strong>1. Verification Call &amp; WhatsApp:</strong> Our Sundarban tour coordinator will connect with you to reconfirm your travel dates and group details.</p>
            <p style="margin: 0 0 8px 0;"><strong>2. Boat &amp; Forest Permit Allocation:</strong> Your luxury safari boat and forest naturalist guide will be reserved for your scheduled date.</p>
            <p style="margin: 0;"><strong>3. Settle on Boarding:</strong> Complete the package payment upon arrival at Godkhali Ghat / Canning or through direct UPI.</p>
        </div>
    </div>

    <!-- VIEW RESERVATION BUTTON (FULL WIDTH TOUCH BUTTON ON MOBILE) -->
    <div style="text-align: center; margin-bottom: 22px;">
        <a href="${trackingUrl}" target="_blank" class="cta-btn" style="display: inline-block; background-color: #5271FF; color: #ffffff; padding: 13px 28px; border-radius: 8px; font-size: 13.5px; font-weight: 700; text-decoration: none; box-shadow: 0 4px 12px rgba(82, 113, 255, 0.3); word-break: break-word;">
            🧭 Track Safari Reservation in Dashboard
        </a>
    </div>

    <!-- SUPPORT / CONTACT FOOTER -->
    <div style="background-color: ${BRAND_LIGHT_BG}; border: 1px solid ${BRAND_BORDER}; border-radius: 10px; padding: 15px; text-align: center;">
        <p style="margin: 0; font-weight: 700; color: ${BRAND_COLOR}; font-size: 13.5px;">DELTA SAFARI — Guest Expedition Support Desk</p>
        <p style="margin: 5px 0 0 0; font-size: 12px; color: #475569; line-height: 1.5; word-break: break-word;">
            Canning, Herobhanga, South 24 Parganas - 743329 | MSME: UDYAM-WB-18-0109198<br>
            Questions? Call us at <a href="tel:+917029533240" style="color: #0f172a; text-decoration: none; font-weight: 700;">+91 7029533240</a> &amp; <a href="tel:+916297603562" style="color: #0f172a; text-decoration: none; font-weight: 700;">+91 6297603562</a><br>
            or email <a href="mailto:sundarban.deltasafari@gmail.com" style="color: ${BRAND_COLOR}; text-decoration: none; font-weight: 600; word-break: break-all;">sundarban.deltasafari@gmail.com</a>
        </p>
    </div>
  `;

  return wrapInBaseTemplate(
      isForAdmin ? `[QUERY BOOKING - UNPAID] #${bookingId} - ${packageName}` : `Safari Reservation Query Received #${bookingId} - ${packageName}`,
      "Safari Reservation Query - Delta Safari",
      content
  );
};

module.exports = {
  buildRegisterOtpHtml,
  buildForgotPasswordOtpHtml,
  buildLoginOtpHtml,
  buildBookingConfirmationHtml,
  buildCustomEnquiryConfirmationHtml,
  buildInvoiceEmailHtml,
  buildQueryBookingEmailHtml,
  buildAdminBookingInquiryHtml,
  encodeInvoiceToken,
  decodeInvoiceToken
};
