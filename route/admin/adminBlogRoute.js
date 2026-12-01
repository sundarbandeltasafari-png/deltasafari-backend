const express = require('express');
const router = express.Router();
const { adminAuthMiddleWare } = require('../../middleware/middleware');
const { createUploader } = require('../../helper/uploadHelper');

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

// Scope all routes here strictly to DeltaSafari ('deltasafari') blogs
router.use((req, res, next) => {
    req.blogPlatform = 'deltasafari';
    next();
});

router.get('/categories', adminAuthMiddleWare, getSundarbanBlogCategories);
router.get('/media', adminAuthMiddleWare, getSundarbanBlogMedia);
router.post('/upload-image', adminAuthMiddleWare, blogUploader.single('image'), uploadSundarbanBlogImage);
router.get('/', adminAuthMiddleWare, getSundarbanBlogs);
router.get('/:id', adminAuthMiddleWare, getSundarbanBlogById);
router.post('/', adminAuthMiddleWare, blogUploadFields, createSundarbanBlog);
router.post('/:id', adminAuthMiddleWare, blogUploadFields, updateSundarbanBlog);
router.put('/:id', adminAuthMiddleWare, blogUploadFields, updateSundarbanBlog);
router.patch('/:id/status', adminAuthMiddleWare, toggleSundarbanBlogStatus);
router.post('/:id/status', adminAuthMiddleWare, toggleSundarbanBlogStatus);
router.delete('/:id', adminAuthMiddleWare, deleteSundarbanBlog);

module.exports = router;
