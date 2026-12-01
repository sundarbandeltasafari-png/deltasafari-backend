const mailJetConf = require('../MailConfig');
const { sendWhatsAppOtp, sendWhatsAppBookingConfirmation } = require('./whatsappHelper');
const {
    buildRegisterOtpHtml,
    buildForgotPasswordOtpHtml,
    buildLoginOtpHtml,
    buildBookingConfirmationHtml,
    buildCustomEnquiryConfirmationHtml,
    buildInvoiceEmailHtml,
    buildQueryBookingEmailHtml,
    buildAdminBookingInquiryHtml
} = require('./emailTemplateHelper');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || process.env.MJ_FROM_EMAIL || 'sundarban.deltasafari@gmail.com';
const ADMIN_NAME = 'Delta Safari Operations';

const sendOtp = (toIdentifier, toName, otp, type, channel = null) => {
    const appName = process.env.APP_NAME || 'Delta Safari';
    const recipientName = toName || 'Valued Traveler';

    const isEmail = validateEmail(toIdentifier);
    const isPhone = isValidPhoneNumber(toIdentifier) || (!isEmail && /^\+?[0-9]{10,14}$/.test(String(toIdentifier).replace(/[\s-]/g, '')));

    // If channel is explicitly whatsapp or identifier is phone number, send via WhatsApp
    if (channel === 'whatsapp' || (!isEmail && isPhone)) {
        sendWhatsAppOtp(toIdentifier, recipientName, otp, type)
            .then((result) => {
                if (result?.success) {
                    console.log(`[WhatsApp] OTP sent successfully to ${toIdentifier} (MessageId: ${result.messageId || 'N/A'})`);
                } else {
                    console.error(`[WhatsApp Failure] OTP failed for ${toIdentifier}:`, result?.error || 'Unknown error');
                }
                return result;
            })
            .catch((err) => {
                console.error("[WhatsApp Error] sendOtp Error:", err?.message || err);
                return false;
            });
        return;
    }

    if (isEmail) {
        let subject = `Verify Registration - ${appName}`;
        let html = buildRegisterOtpHtml(otp, recipientName);

        if (type === 'reset' || type === 'forgot') {
            subject = `Reset Password Verification Code - ${appName}`;
            html = buildForgotPasswordOtpHtml(otp, recipientName);
        } else if (type === 'login-otp') {
            subject = `Login OTP Code - ${appName}`;
            html = buildLoginOtpHtml(otp, recipientName);
        }

        mailJetConf(toIdentifier, recipientName, subject, html)
            .then((result) => {
                console.log(`[Email] OTP email sent successfully to ${toIdentifier}`);
                return true;
            })
            .catch((err) => {
                console.error("[Email Error] sendOtp Error:", err?.message || err);
                return false;
            });
    }
};


/**
 * Sends official booking invoice to BOTH Logged-in User and Admin upon Razorpay payment confirmation.
 */
const sendPaidBookingInvoiceDualEmail = (userEmail, userName, bookingData) => {
    const bookingId = bookingData.id || bookingData.bookings_id || `BK-${Date.now().toString().slice(-6)}`;
    const packageName = bookingData.package_title || bookingData.title || bookingData.package_name || "Delta Safari Tour Package";
    const totalAmount = Number(bookingData.total_cost || 0);
    const recipientName = userName || bookingData.customer_name || 'Valued Traveler';

    // 1. Send Invoice to Logged-in User
    if (validateEmail(userEmail)) {
        const userSubject = `Invoice & Booking Confirmation #${bookingId} - ${packageName} | Delta Safari`;
        const userHtml = buildInvoiceEmailHtml(bookingData, recipientName, false);

        mailJetConf(userEmail, recipientName, userSubject, userHtml)
            .then(() => {
                console.log(`[Email] Invoice sent to User (${userEmail}) for Booking #${bookingId}`);
            })
            .catch((err) => {
                console.error(`[Email Error] Failed to send invoice to user (${userEmail}):`, err?.message || err);
            });
    }

    // 2. Send Invoice Copy to Admin
    if (validateEmail(ADMIN_EMAIL)) {
        const adminSubject = `[PAID BOOKING] #${bookingId} Invoice - ${packageName} (₹${totalAmount.toLocaleString('en-IN')})`;
        const adminHtml = buildInvoiceEmailHtml(bookingData, recipientName, true);

        mailJetConf(ADMIN_EMAIL, ADMIN_NAME, adminSubject, adminHtml)
            .then(() => {
                console.log(`[Email] Invoice copy sent to Admin (${ADMIN_EMAIL}) for Booking #${bookingId}`);
            })
            .catch((err) => {
                console.error(`[Email Error] Failed to send invoice copy to admin (${ADMIN_EMAIL}):`, err?.message || err);
            });
    }

    // 3. Send WhatsApp booking confirmation if customer phone number is available
    const customerPhone = bookingData.customer_phone || bookingData.phone || bookingData.whatsapp_number || bookingData.user_phone || bookingData.user_account_phone;
    if (customerPhone) {
        sendWhatsAppBookingConfirmation(customerPhone, recipientName, bookingData)
            .then(() => {
                console.log(`[WhatsApp] Booking confirmation sent to ${customerPhone} for Booking #${bookingId}`);
            })
            .catch((err) => {
                console.error(`[WhatsApp Error] Failed to send booking confirmation to ${customerPhone}:`, err?.message || err);
            });
    }
};

/**
 * Sends Query Booking / Reservation received email to Customer AND Admin.
 * Clearly states Payment Status: Unpaid / Pay on Boarding (No payment received confirmation).
 */
const sendQueryBookingDualEmail = (userEmail, userName, bookingData) => {
    const bookingId = bookingData.id || bookingData.bookings_id || `BK-${Date.now().toString().slice(-6)}`;
    const packageName = bookingData.package_title || bookingData.title || bookingData.package_name || "Delta Safari Tour Package";
    const totalAmount = Number(bookingData.total_cost || 0);
    const recipientName = userName || bookingData.customer_name || 'Valued Traveler';

    // 1. Send Query Booking Notice to Traveler
    if (validateEmail(userEmail)) {
        const userSubject = `Safari Reservation Query Received #${bookingId} - ${packageName} | Delta Safari`;
        const userHtml = buildQueryBookingEmailHtml(bookingData, recipientName, false);

        mailJetConf(userEmail, recipientName, userSubject, userHtml)
            .then(() => {
                console.log(`[Email] Query Booking notice sent to User (${userEmail}) for Booking #${bookingId}`);
            })
            .catch((err) => {
                console.error(`[Email Error] Failed to send query booking email to user (${userEmail}):`, err?.message || err);
            });
    }

    // 2. Send Unpaid Query Notice to Admin
    if (validateEmail(ADMIN_EMAIL)) {
        const adminSubject = `[QUERY BOOKING - UNPAID] #${bookingId} - ${packageName} (₹${totalAmount.toLocaleString('en-IN')}) - ${recipientName}`;
        const adminHtml = buildQueryBookingEmailHtml(bookingData, recipientName, true);

        mailJetConf(ADMIN_EMAIL, ADMIN_NAME, adminSubject, adminHtml)
            .then(() => {
                console.log(`[Email] Query booking copy sent to Admin (${ADMIN_EMAIL}) for Booking #${bookingId}`);
            })
            .catch((err) => {
                console.error(`[Email Error] Failed to send query booking copy to admin (${ADMIN_EMAIL}):`, err?.message || err);
            });
    }

    // 3. Send WhatsApp booking notification if customer phone number is available
    const customerPhone = bookingData.customer_phone || bookingData.phone || bookingData.whatsapp_number || bookingData.user_phone || bookingData.user_account_phone;
    if (customerPhone) {
        sendWhatsAppBookingConfirmation(customerPhone, recipientName, bookingData)
            .then(() => {
                console.log(`[WhatsApp] Booking query notification sent to ${customerPhone} for Booking #${bookingId}`);
            })
            .catch((err) => {
                console.error(`[WhatsApp Error] Failed to send booking query WhatsApp to ${customerPhone}:`, err?.message || err);
            });
    }
};

/**
 * Sends booking details email to ADMIN ONLY when someone submits the booking form (inquiry request).
 */
const sendAdminBookingInquiryEmail = (bookingData) => {
    if (!validateEmail(ADMIN_EMAIL)) return;
    const bookingId = bookingData.id || bookingData.bookings_id || `INQ-${Date.now().toString().slice(-6)}`;
    const packageName = bookingData.package_title || bookingData.title || bookingData.package_name || "Delta Safari Tour Package";
    const clientName = bookingData.customer_name || 'Prospective Traveler';
    const subject = `[NEW BOOKING INQUIRY] #${bookingId} - ${packageName} (${clientName})`;
    const html = buildAdminBookingInquiryHtml(bookingData);

    mailJetConf(ADMIN_EMAIL, ADMIN_NAME, subject, html)
        .then(() => {
            console.log(`[Email] Booking form enquiry dispatched to Admin (${ADMIN_EMAIL}) for Request #${bookingId}`);
        })
        .catch((err) => {
            console.error(`[Email Error] Failed to send booking enquiry to admin:`, err?.message || err);
        });
};

const sendBookingConfirmationEmail = (toEmail, toName, bookingData) => {
    const recipientName = toName || bookingData?.customer_name || 'Valued Traveler';
    const bookingId = bookingData?.id || bookingData?.booking_id || `BK-${Date.now().toString().slice(-6)}`;

    // Send WhatsApp confirmation if phone number is present
    const customerPhone = bookingData?.customer_phone || bookingData?.phone || bookingData?.whatsapp_number || bookingData?.user_account_phone;
    if (customerPhone) {
        sendWhatsAppBookingConfirmation(customerPhone, recipientName, bookingData)
            .then(() => {
                console.log(`[WhatsApp] Booking confirmation sent to ${customerPhone}`);
            })
            .catch((err) => {
                console.error("[WhatsApp Error] sendBookingConfirmation WhatsApp Error:", err?.message || err);
            });
    }

    if (!validateEmail(toEmail)) return;
    const subject = `Booking Confirmation #${bookingId} - Delta Safari`;
    const html = buildBookingConfirmationHtml(bookingData, recipientName);

    mailJetConf(toEmail, recipientName, subject, html)
        .then(() => {
            console.log(`[Email] Booking confirmation email sent to ${toEmail}`);
        })
        .catch((err) => {
            console.error("[Email Error] sendBookingConfirmationEmail Error:", err?.message || err);
        });
};

const sendCustomEnquiryConfirmationEmail = (toEmail, toName, enquiryData) => {
    if (!validateEmail(toEmail)) return;
    const recipientName = toName || 'Valued Client';
    const subject = `Custom Package Request Received - Delta Safari`;
    const html = buildCustomEnquiryConfirmationHtml(enquiryData, recipientName);

    mailJetConf(toEmail, recipientName, subject, html)
        .then(() => {
            console.log(`[Email] Custom enquiry email sent to ${toEmail}`);
        })
        .catch((err) => {
            console.error("[Email Error] sendCustomEnquiryConfirmationEmail Error:", err?.message || err);
        });
};

function validateEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
}

function isValidPhoneNumber(phone) {
    const regex = /^\d{10}$/;
    return regex.test(phone);
}

function generateReferralCode(length = 8) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
}

module.exports = {
    sendOtp,
    sendPaidBookingInvoiceDualEmail,
    sendQueryBookingDualEmail,
    sendAdminBookingInquiryEmail,
    sendBookingConfirmationEmail,
    sendCustomEnquiryConfirmationHtml: sendCustomEnquiryConfirmationEmail,
    sendCustomEnquiryConfirmationEmail,
    validateEmail,
    isValidPhoneNumber,
    generateReferralCode
};