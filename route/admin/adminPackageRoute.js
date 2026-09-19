const express = require('express');
const { adminAuthMiddleWare } = require('../../middleware/middleware');
const { getAllPackageType, createPackage, getAllPackages, getParticularPackage, editPackage, deletePackage, getAllBookings, duplicatePackage, getDefaultPolicies, saveDefaultPolicies } = require('../../controller/admin/package/adminPackageController');
const { createUploader } = require('../../helper/uploadHelper');
const validateSchema = require('../../middleware/validateSchema');
const { tourValidationSchema } = require('../../schema/packageSchema');
const router = express.Router();

// Package Types
const uploadPost = createUploader('both', 'packages');
router.route('/getAllPackageType').get(adminAuthMiddleWare, getAllPackageType)
router.route('/createPackage').post(adminAuthMiddleWare, validateSchema(tourValidationSchema), uploadPost.fields([
    { name: 'images[]', maxCount: 15 },
    { name: 'videos[]', maxCount: 5 }
]), createPackage)
router.route('/getAllPackages').get(adminAuthMiddleWare, getAllPackages);
router.route('/getParticularPackage').get(adminAuthMiddleWare, getParticularPackage);
router.route('/editParticularPackage').post(adminAuthMiddleWare, validateSchema(tourValidationSchema), uploadPost.fields([
    { name: 'images[]', maxCount: 15 },
    { name: 'videos[]', maxCount: 5 }
]), editPackage);
router.route('/deletePackage').delete(adminAuthMiddleWare, deletePackage);

// Duplicate Package Route
router.route('/duplicatePackage').post(adminAuthMiddleWare, duplicatePackage).get(adminAuthMiddleWare, duplicatePackage);

// Default Policies Routes
router.route('/getDefaultPolicies').get(adminAuthMiddleWare, getDefaultPolicies);
router.route('/saveDefaultPolicies').post(adminAuthMiddleWare, saveDefaultPolicies);

router.route('/getAllBookings').get(adminAuthMiddleWare, getAllBookings)


module.exports = router;