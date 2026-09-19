const asyncHandler = require('express-async-handler');
const {
    getBookingUsersListModel,
    getBookingUserDetailsModel
} = require('../../model/admin/bookingUsersModel');

/**
 * @desc Get All Booking Users with Aggregated Booking History
 * @route GET /admin/crm/booking-users
 */
const getBookingUsersList = asyncHandler(async (req, res) => {
    const {
        page = 1,
        limit = 20,
        search = '',
        payment_status = 'all'
    } = req.query;

    const result = await getBookingUsersListModel({
        page,
        limit,
        search,
        payment_status
    });

    res.status(200).json({
        status: true,
        data: result,
        msg: 'Booking users retrieved successfully.'
    });
});

/**
 * @desc Get Single Booking User with Full Details, Bookings, and Payments
 * @route GET /admin/crm/booking-users/details
 */
const getBookingUserDetails = asyncHandler(async (req, res) => {
    const { key = '', phone = '', email = '' } = req.query;

    if (!key && !phone && !email) {
        return res.status(400).json({
            status: false,
            msg: 'Customer key, phone, or email is required.'
        });
    }

    const user = await getBookingUserDetailsModel({ key, phone, email });

    if (!user) {
        return res.status(404).json({
            status: false,
            msg: 'Booking user not found.'
        });
    }

    res.status(200).json({
        status: true,
        data: user,
        msg: 'Booking user details retrieved successfully.'
    });
});

module.exports = {
    getBookingUsersList,
    getBookingUserDetails
};
