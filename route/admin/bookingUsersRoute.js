const express = require('express');
const router = express.Router();
const { adminAuthMiddleWare } = require('../../middleware/middleware');
const {
    getBookingUsersList,
    getBookingUserDetails
} = require('../../controller/admin/bookingUsersController');

// Booking Users & Details (Accessible to all admins & employees)
router.get('/details', adminAuthMiddleWare, getBookingUserDetails);
router.get('/', adminAuthMiddleWare, getBookingUsersList);

module.exports = router;
