const express = require('express');
const router = express.Router();
const {
    getSundarbanSettings,
    getSundarbanPackages,
    getSundarbanParticularPackage,
    createSundarbanCustomTourLead,
    createSundarbanRazorpayOrder,
    verifySundarbanRazorpayPayment,
    createSundarbanBooking,
    sendSundarbanBookingNotification,
    getSundarbanGuide,
    getSundarbanGallery,
    getSundarbanAbout,
    getSundarbanFaqs,
    getSundarbanContact,
    getSundarbanReviews,
    getSundarbanPageSeoList,
    getSundarbanPageSeoParticular,
    getSundarbanBranding
} = require('../controller/sundarbanController');

// Public Settings & Info
router.get('/settings', getSundarbanSettings);
router.get('/branding', getSundarbanBranding);

// Safari Guide
router.get('/guide', getSundarbanGuide);

// Gallery
router.get('/gallery', getSundarbanGallery);

// About Us
router.get('/about', getSundarbanAbout);

// FAQs
router.get('/faqs', getSundarbanFaqs);

// Contact Info
router.get('/contact', getSundarbanContact);

// User Reviews / Testimonials
router.get('/reviews', getSundarbanReviews);

// Page SEO Details
router.get('/seo', getSundarbanPageSeoList);
router.get('/seo/:page_key', getSundarbanPageSeoParticular);

// Tour Packages
router.get('/packages', getSundarbanPackages);
router.get('/package/:slug', getSundarbanParticularPackage);
router.get('/package', getSundarbanParticularPackage);

// Custom Tour Lead
router.post('/custom-tour-lead', createSundarbanCustomTourLead);
router.post('/leads', createSundarbanCustomTourLead);

// Booking & Razorpay Online Payment
router.post('/create-order', createSundarbanRazorpayOrder);
router.post('/create-razorpay-order', createSundarbanRazorpayOrder);
router.post('/verify-payment', verifySundarbanRazorpayPayment);
router.post('/verify-razorpay-payment', verifySundarbanRazorpayPayment);
router.post('/create-booking', createSundarbanBooking);
router.post('/booking-inquiry', createSundarbanBooking);
router.post('/send-booking-notification', sendSundarbanBookingNotification);

module.exports = router;
