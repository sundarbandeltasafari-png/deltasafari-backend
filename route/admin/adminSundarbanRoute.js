const express = require('express');
const router = express.Router();
const { adminAuthMiddleWare } = require('../../middleware/middleware');
const { createUploader } = require('../../helper/uploadHelper');
const sundarbanUploader = createUploader('image', 'sundarban');
const blogUploader = createUploader('image', 'posts');
const blogUploadFields = blogUploader.fields([
    { name: 'featured_image', maxCount: 1 },
    { name: 'og_image', maxCount: 1 }
]);

const {
    getSundarbanBlogs,
    getSundarbanBlogCategories,
    getSundarbanBlogById,
    createSundarbanBlog,
    updateSundarbanBlog,
    toggleSundarbanBlogStatus,
    deleteSundarbanBlog,
    uploadSundarbanBlogImage,
    getSundarbanBlogMedia
} = require('../../controller/sundarbanBlogController');

const {
    getSundarbanSettings,
    updateSundarbanSettings,
    getSundarbanPackages,
    getSundarbanLeads,
    createSundarbanCustomTourLead,
    getSundarbanBookings,
    getSundarbanStats,
    getSundarbanGuide,
    updateSundarbanGuide,
    getSundarbanGallery,
    createSundarbanGalleryItem,
    updateSundarbanGalleryItem,
    deleteSundarbanGalleryItem,
    getSundarbanAbout,
    updateSundarbanAbout,
    getSundarbanFaqs,
    createSundarbanFaq,
    updateSundarbanFaq,
    deleteSundarbanFaq,
    getSundarbanContact,
    updateSundarbanContact,
    getSundarbanReviews,
    createSundarbanReview,
    updateSundarbanReview,
    deleteSundarbanReview,
    getSundarbanPageSeoList,
    getSundarbanPageSeoParticular,
    updateSundarbanPageSeo,
    uploadSundarbanImage,
    getSundarbanBranding,
    updateSundarbanBranding
} = require('../../controller/sundarbanController');

// Branding (Logo, Favicon, Mobile Logo, Footer Logo)
router.get('/branding', adminAuthMiddleWare, getSundarbanBranding);
router.post('/branding', adminAuthMiddleWare, updateSundarbanBranding);
router.put('/branding', adminAuthMiddleWare, updateSundarbanBranding);

// Sundarban Settings
router.get('/settings', adminAuthMiddleWare, getSundarbanSettings);
router.post('/settings', adminAuthMiddleWare, updateSundarbanSettings);
router.put('/settings', adminAuthMiddleWare, updateSundarbanSettings);

// Safari Guide
router.get('/guide', adminAuthMiddleWare, getSundarbanGuide);
router.post('/guide', adminAuthMiddleWare, updateSundarbanGuide);
router.put('/guide', adminAuthMiddleWare, updateSundarbanGuide);

// Gallery
router.get('/gallery', adminAuthMiddleWare, getSundarbanGallery);
router.post('/gallery', adminAuthMiddleWare, sundarbanUploader.single('image'), createSundarbanGalleryItem);
router.post('/gallery/:id', adminAuthMiddleWare, sundarbanUploader.single('image'), updateSundarbanGalleryItem);
router.put('/gallery/:id', adminAuthMiddleWare, sundarbanUploader.single('image'), updateSundarbanGalleryItem);
router.delete('/gallery/:id', adminAuthMiddleWare, deleteSundarbanGalleryItem);

// About Us
router.get('/about', adminAuthMiddleWare, getSundarbanAbout);
router.post('/about', adminAuthMiddleWare, updateSundarbanAbout);
router.put('/about', adminAuthMiddleWare, updateSundarbanAbout);

// FAQs
router.get('/faqs', adminAuthMiddleWare, getSundarbanFaqs);
router.post('/faqs', adminAuthMiddleWare, createSundarbanFaq);
router.post('/faqs/:id', adminAuthMiddleWare, updateSundarbanFaq);
router.put('/faqs/:id', adminAuthMiddleWare, updateSundarbanFaq);
router.delete('/faqs/:id', adminAuthMiddleWare, deleteSundarbanFaq);

// Contact Details
router.get('/contact', adminAuthMiddleWare, getSundarbanContact);
router.post('/contact', adminAuthMiddleWare, updateSundarbanContact);
router.put('/contact', adminAuthMiddleWare, updateSundarbanContact);

// User Reviews
router.get('/reviews', adminAuthMiddleWare, getSundarbanReviews);
router.post('/reviews', adminAuthMiddleWare, sundarbanUploader.single('image'), createSundarbanReview);
router.post('/reviews/:id', adminAuthMiddleWare, sundarbanUploader.single('image'), updateSundarbanReview);
router.put('/reviews/:id', adminAuthMiddleWare, sundarbanUploader.single('image'), updateSundarbanReview);
router.delete('/reviews/:id', adminAuthMiddleWare, deleteSundarbanReview);

// Manage All Page SEO Details
router.get('/seo', adminAuthMiddleWare, getSundarbanPageSeoList);
router.get('/seo/:page_key', adminAuthMiddleWare, getSundarbanPageSeoParticular);
router.post('/seo', adminAuthMiddleWare, sundarbanUploader.single('image'), updateSundarbanPageSeo);
router.post('/seo/:page_key', adminAuthMiddleWare, sundarbanUploader.single('image'), updateSundarbanPageSeo);
router.put('/seo', adminAuthMiddleWare, sundarbanUploader.single('image'), updateSundarbanPageSeo);
router.put('/seo/:page_key', adminAuthMiddleWare, sundarbanUploader.single('image'), updateSundarbanPageSeo);

// Generic Image Upload
router.post('/upload-image', adminAuthMiddleWare, sundarbanUploader.single('image'), uploadSundarbanImage);

// Sundarban Leads
router.get('/leads', adminAuthMiddleWare, getSundarbanLeads);
router.post('/leads', adminAuthMiddleWare, createSundarbanCustomTourLead);

// Sundarban Bookings
router.get('/bookings', adminAuthMiddleWare, getSundarbanBookings);

// Sundarban Packages
router.get('/packages', adminAuthMiddleWare, getSundarbanPackages);

// Sundarban Blogs (CRUD + SEO Meta + Image Management)
router.get('/blogs/categories', adminAuthMiddleWare, getSundarbanBlogCategories);
router.get('/blogs/media', adminAuthMiddleWare, getSundarbanBlogMedia);
router.post('/blogs/upload-image', adminAuthMiddleWare, blogUploader.single('image'), uploadSundarbanBlogImage);
router.get('/blogs', adminAuthMiddleWare, getSundarbanBlogs);
router.get('/blogs/:id', adminAuthMiddleWare, getSundarbanBlogById);
router.post('/blogs', adminAuthMiddleWare, blogUploadFields, createSundarbanBlog);
router.post('/blogs/:id', adminAuthMiddleWare, blogUploadFields, updateSundarbanBlog);
router.put('/blogs/:id', adminAuthMiddleWare, blogUploadFields, updateSundarbanBlog);
router.patch('/blogs/:id/status', adminAuthMiddleWare, toggleSundarbanBlogStatus);
router.post('/blogs/:id/status', adminAuthMiddleWare, toggleSundarbanBlogStatus);
router.delete('/blogs/:id', adminAuthMiddleWare, deleteSundarbanBlog);

// Sundarban Stats
router.get('/stats', adminAuthMiddleWare, getSundarbanStats);

module.exports = router;
