const asyncHandler = require('express-async-handler');
const md5 = require('md5');
const { getFollowupsListModel } = require('../../../model/admin/crmFollowupModel');
const { 
    getAllContactsModel,
    getAllCorporateLeadEnquiriesModel,
    getParticularCorporateLeadEnquiryModel,
    updateCorporateLeadEnquiryModel,
    getAdminDashboardStatsModel,
    getAllHolidayEnquiriesModel,
    getParticularHolidayEnquiryModel,
    updateHolidayEnquiryModel,
    getAllContactQueriesAdminModel,
    getParticularContactQueryAdminModel,
    updateContactQueryAdminModel,
    deleteContactQueryAdminModel,
    getAllBookingsAdminModel,
    getParticularBookingAdminModel,
    updateBookingAdminModel,
    deleteBookingAdminModel
} = require('../../../model/admin/service/adminServiceModel');

// Contact list
const getAllContactList = asyncHandler(async (req, res) => {
    try {
        const contacts = await getAllContactsModel();
        return res.status(200).json({ status: true, msg: 'All Contacts.', contacts: contacts })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' })
    }
})

// 2nd API: View all corporate lead enquiries for admin
const getAllCorporateLeadEnquiries = asyncHandler(async (req, res) => {
    try {
        const leads = await getAllCorporateLeadEnquiriesModel();
        return res.status(200).json({ status: true, msg: 'All corporate lead enquiries fetched successfully.', leads: leads })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' })
    }
})

// 3rd API: View a particular corporate lead enquiry by ID
const getParticularCorporateLeadEnquiry = asyncHandler(async (req, res) => {
    try {
        const id = req?.query?.id || req?.body?.id;
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Please enter a valid corporate lead enquiry ID.' })
        }
        const lead = await getParticularCorporateLeadEnquiryModel(id);
        if (!lead || lead.length === 0) {
            return res.status(404).json({ status: false, msg: 'Corporate lead enquiry not found.' });
        }
        return res.status(200).json({ status: true, msg: 'Corporate lead enquiry fetched successfully.', lead: lead[0] })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' })
    }
})

// 4th API: Edit or change status of a corporate lead enquiry
const updateCorporateLeadEnquiry = asyncHandler(async (req, res) => {
    try {
        const id = req?.body?.id || req?.query?.id;
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Please enter a valid corporate lead enquiry ID.' })
        }
        const existingLead = await getParticularCorporateLeadEnquiryModel(id);
        if (!existingLead || existingLead.length === 0) {
            return res.status(404).json({ status: false, msg: 'Corporate lead enquiry not found.' });
        }

        const updateData = { ...req.body };
        delete updateData.id;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ status: false, msg: 'Please enter details to update.' });
        }

        const result = await updateCorporateLeadEnquiryModel(updateData, id);
        return res.status(200).json({ status: true, msg: 'Corporate lead enquiry updated successfully.', result: result })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' })
    }
})

// --- Holiday Enquiries (Admin APIs) ---

// 2nd API: List all holiday enquiries for admin
const getAllHolidayEnquiries = asyncHandler(async (req, res) => {
    try {
        const enquiries = await getAllHolidayEnquiriesModel();
        return res.status(200).json({ status: true, msg: 'All holiday enquiries fetched successfully.', enquiries: enquiries });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// 3rd API: View details of a particular holiday enquiry by ID
const getParticularHolidayEnquiry = asyncHandler(async (req, res) => {
    try {
        const id = req?.query?.id || req?.body?.id;
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Please enter a valid holiday enquiry ID.' });
        }
        const enquiry = await getParticularHolidayEnquiryModel(id);
        if (!enquiry || enquiry.length === 0) {
            return res.status(404).json({ status: false, msg: 'Holiday enquiry not found.' });
        }
        return res.status(200).json({ status: true, msg: 'Holiday enquiry fetched successfully.', enquiry: enquiry[0] });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// 4th API: Edit or change status of a holiday enquiry
const updateHolidayEnquiry = asyncHandler(async (req, res) => {
    try {
        const id = req?.body?.id || req?.query?.id;
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Please enter a valid holiday enquiry ID.' });
        }
        const existingEnquiry = await getParticularHolidayEnquiryModel(id);
        if (!existingEnquiry || existingEnquiry.length === 0) {
            return res.status(404).json({ status: false, msg: 'Holiday enquiry not found.' });
        }

        const updateData = { ...req.body };
        delete updateData.id;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ status: false, msg: 'Please enter details to update.' });
        }

        const result = await updateHolidayEnquiryModel(updateData, id);
        return res.status(200).json({ status: true, msg: 'Holiday enquiry updated successfully.', result: result });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// 5th API: Create a Custom WhatsApp Lead from Holiday Enquiry
const createHolidayEnquiryWhatsAppLead = asyncHandler(async (req, res) => {
    try {
        const enquiry_id = req.body?.enquiry_id || req.body?.id;
        if (!enquiry_id) {
            return res.status(400).json({ status: false, msg: 'Please provide a valid enquiry_id.' });
        }

        const enquiries = await getParticularHolidayEnquiryModel(enquiry_id);
        const enquiry = enquiries && enquiries.length > 0 ? enquiries[0] : null;
        if (!enquiry) {
            return res.status(404).json({ status: false, msg: 'Custom package enquiry not found.' });
        }

        const phone = req.body?.phone || enquiry.phone;
        if (!phone || !String(phone).trim()) {
            return res.status(400).json({ status: false, msg: 'Phone number is missing for this enquiry.' });
        }

        const name = (req.body?.full_name || req.body?.name || enquiry.full_name || enquiry.name || '').trim() || 'Custom Package Lead';
        const email = req.body?.email !== undefined ? req.body.email : (enquiry.email || '');
        const destination = req.body?.destination || enquiry.destination || 'Custom Tour';
        const travelDate = req.body?.travel_date || enquiry.departure_date || enquiry.travel_date || null;
        const adults = req.body?.adults_count || req.body?.adults || enquiry.adults_count || enquiry.adults || 2;
        const children = req.body?.children_count || req.body?.children || enquiry.children_count || enquiry.children || 0;
        const infants = req.body?.infants_count || enquiry.infants_count || 0;
        const bookingDays = req.body?.duration_days || req.body?.booking_days || enquiry.duration_days || 1;
        const budget = req.body?.budget !== undefined ? req.body.budget : (enquiry.budget || enquiry.budget_band || '');
        const notes = req.body?.message !== undefined ? req.body.message : (enquiry.special_notes || enquiry.message || '');
        const assigned_to = req.body?.assigned_to !== undefined ? req.body.assigned_to : 'auto';

        const packageName = destination ? `Custom Package: ${destination}` : 'Custom Package';
        const extraNote = `[Custom Package Enquiry #${enquiry.id}] Destination: ${destination} | Guests: ${adults} Adults, ${children} Children | Travel Date: ${travelDate || 'N/A'} | Budget: ${budget || 'N/A'}${notes ? ` | Notes: ${notes}` : ''}`;

        const { createManualLeadModel } = require('../../../model/admin/whatsappModel');
        const leadResult = await createManualLeadModel({
            name,
            phone,
            email,
            assigned_to,
            lead_type: 'warm',
            travel_destination: destination,
            travel_date: travelDate,
            booking_days: bookingDays,
            adults,
            children,
            infants,
            number_of_persons: (parseInt(adults, 10) || 0) + (parseInt(children, 10) || 0) || 2,
            total_rooms: 1,
            package_name: packageName,
            package_rate: budget,
            extra_note: extraNote,
            requestingUser: req.user
        });

        const contactId = leadResult.contact_id;

        // Link holiday_enquiries record to whatsapp_lead_id and update fields if modified
        const updatePayload = {
            whatsapp_lead_id: contactId
        };
        if (req.body?.full_name || req.body?.name) {
            updatePayload.full_name = (req.body.full_name || req.body.name).trim();
            updatePayload.name = updatePayload.full_name;
        }
        if (req.body?.phone) updatePayload.phone = req.body.phone;
        if (req.body?.email !== undefined) updatePayload.email = req.body.email;
        if (req.body?.destination) updatePayload.destination = req.body.destination;
        if (req.body?.departure_city) updatePayload.departure_city = req.body.departure_city;
        if (req.body?.travel_date) updatePayload.travel_date = req.body.travel_date;
        if (req.body?.duration_days) updatePayload.duration_days = Number(req.body.duration_days);
        if (req.body?.duration_nights !== undefined) updatePayload.duration_nights = Number(req.body.duration_nights);
        if (req.body?.adults_count || req.body?.adults) {
            updatePayload.adults_count = Number(req.body.adults_count || req.body.adults);
            updatePayload.adults = String(updatePayload.adults_count);
        }
        if (req.body?.children_count !== undefined || req.body?.children !== undefined) {
            updatePayload.children_count = Number(req.body.children_count !== undefined ? req.body.children_count : req.body.children);
            updatePayload.children = String(updatePayload.children_count);
        }
        if (req.body?.hotel_category) updatePayload.hotel_category = req.body.hotel_category;
        if (req.body?.meal_plan) updatePayload.meal_plan = req.body.meal_plan;
        if (req.body?.cab_type) updatePayload.cab_type = req.body.cab_type;
        if (req.body?.budget !== undefined) updatePayload.budget = req.body.budget;
        if (req.body?.message !== undefined || req.body?.special_notes !== undefined) {
            updatePayload.message = req.body.message !== undefined ? req.body.message : req.body.special_notes;
        }
        if (req.body?.status) updatePayload.status = req.body.status;

        await updateHolidayEnquiryModel(updatePayload, enquiry.id);

        return res.status(200).json({
            status: true,
            msg: leadResult.is_new ? '🎉 Custom WhatsApp Lead created successfully!' : 'Lead updated successfully in WhatsApp CRM.',
            contact_id: contactId,
            phone: leadResult.cleanPhone || phone,
            data: leadResult
        });
    } catch (error) {
        console.error('[createHolidayEnquiryWhatsAppLead Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Something went wrong while creating WhatsApp lead.' });
    }
});

// Dashboard API: Overview metrics & recent activities
const getAdminDashboard = asyncHandler(async (req, res) => {
    try {
        const timeframe = req.query?.timeframe || req.body?.timeframe || '6m';
        const dashboardData = await getAdminDashboardStatsModel(timeframe);
        return res.status(200).json({
            status: true,
            message: 'Dashboard analytics retrieved successfully',
            msg: 'Dashboard analytics retrieved successfully',
            data: dashboardData
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// --- Contact Queries (Admin APIs) ---

// 1. Get all contact queries
const getAllContactQueriesAdmin = asyncHandler(async (req, res) => {
    try {
        const queries = await getAllContactQueriesAdminModel();
        return res.status(200).json({ status: true, msg: 'All contact queries fetched successfully.', data: queries });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// 2. Get a particular contact query by ID
const getParticularContactQueryAdmin = asyncHandler(async (req, res) => {
    try {
        const id = req?.query?.id || req?.body?.id;
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Please enter a valid contact query ID.' });
        }
        const query = await getParticularContactQueryAdminModel(id);
        if (!query || query.length === 0) {
            return res.status(404).json({ status: false, msg: 'Contact query not found.' });
        }
        return res.status(200).json({ status: true, msg: 'Contact query fetched successfully.', data: query[0] });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// 3. Update contact query details/status (e.g. status: 'new' | 'read' | 'replied' | 'archived')
const updateContactQueryAdmin = asyncHandler(async (req, res) => {
    try {
        const id = req?.body?.id || req?.query?.id;
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Please enter a valid contact query ID.' });
        }
        const existingQuery = await getParticularContactQueryAdminModel(id);
        if (!existingQuery || existingQuery.length === 0) {
            return res.status(404).json({ status: false, msg: 'Contact query not found.' });
        }

        const updateData = { ...req.body };
        delete updateData.id;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ status: false, msg: 'Please enter details to update.' });
        }

        const result = await updateContactQueryAdminModel(updateData, id);
        return res.status(200).json({ status: true, msg: 'Contact query updated successfully.', result: result });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// 4. Delete a contact query
const deleteContactQueryAdmin = asyncHandler(async (req, res) => {
    try {
        const id = req?.body?.id || req?.query?.id;
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Please enter a valid contact query ID.' });
        }
        const existingQuery = await getParticularContactQueryAdminModel(id);
        if (!existingQuery || existingQuery.length === 0) {
            return res.status(404).json({ status: false, msg: 'Contact query not found.' });
        }

        const result = await deleteContactQueryAdminModel(id);
        return res.status(200).json({ status: true, msg: 'Contact query deleted successfully.', result: result });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// --- Bookings (Admin APIs) ---

// 1. Get all bookings for admin
const getAllBookings = asyncHandler(async (req, res) => {
    try {
        const bookings = await getAllBookingsAdminModel();
        return res.status(200).json({ status: true, msg: 'All bookings fetched successfully.', bookings: bookings });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// 1b. Get Combined Bookings (Package Reservations + Manual Converted Leads)
const getCombinedBookings = asyncHandler(async (req, res) => {
    try {
        const reservations = await getAllBookingsAdminModel();
        
        let convertedLeads = [];
        try {
            const followupsRes = await getFollowupsListModel({
                is_converted: 'true',
                limit: 1000,
                requestingUser: req.user
            });
            if (followupsRes && Array.isArray(followupsRes.followups)) {
                convertedLeads = followupsRes.followups.filter(f => f.is_converted == 1);
            }
        } catch (fErr) {
            console.error("Error loading converted leads for combined bookings:", fErr);
        }

        return res.status(200).json({
            status: true,
            msg: 'Combined bookings loaded successfully.',
            reservations: reservations || [],
            converted_leads: convertedLeads || [],
            total_reservations: (reservations || []).length,
            total_converted_leads: (convertedLeads || []).length,
            total_combined: (reservations || []).length + (convertedLeads || []).length
        });
    } catch (error) {
        console.error("Error in getCombinedBookings:", error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// 2. Get particular booking details
const getParticularBooking = asyncHandler(async (req, res) => {
    try {
        const id = req?.query?.id || req?.body?.id;
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Please enter a valid booking ID.' });
        }
        const booking = await getParticularBookingAdminModel(id);
        if (!booking || booking.length === 0) {
            return res.status(404).json({ status: false, msg: 'Booking not found.' });
        }
        return res.status(200).json({ status: true, msg: 'Booking details fetched successfully.', booking: booking[0] });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// 3. Update booking status/details & Mark as Booked with Agent Commission Crediting
const updateBooking = asyncHandler(async (req, res) => {
    try {
        const id = req?.body?.id || req?.query?.id;
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Please enter a valid booking ID.' });
        }
        const existingBooking = await getParticularBookingAdminModel(id);
        if (!existingBooking || existingBooking.length === 0) {
            return res.status(404).json({ status: false, msg: 'Booking not found.' });
        }

        const b = existingBooking[0];
        const updateData = { ...req.body };
        delete updateData.id;
        delete updateData.action;

        // If marking as booked (Confirmed & Settled)
        if (Number(req.body?.booking_status) === 2 || req.body?.action === 'mark_booked') {
            updateData.booking_status = 2;
            updateData.payment_status = 1;

            // Credit commission to agent wallet if not already credited
            const agentUserId = b.user_id;
            const commAmount = Number(b.commission_amount) || 0;

            if (agentUserId && commAmount > 0 && Number(b.commission_status) !== 1) {
                updateData.commission_status = 1;
                
                // Credit agent wallet balance in user_master
                const connection = require('../../../Connection');
                await new Promise((resolve) => {
                    connection.query('UPDATE user_master SET wallet_balance = COALESCE(wallet_balance, 0) + ? WHERE id = ?', [commAmount, agentUserId], (err, result) => {
                        if (err) console.error('Error crediting agent wallet:', err);
                        resolve(result);
                    });
                });

                // Insert wallet transaction record
                await new Promise((resolve) => {
                    const transData = {
                        user_id: agentUserId,
                        booking_id: id,
                        amount: commAmount,
                        type: 'CREDIT',
                        source: 'COMMISSION',
                        description: `Agent Commission credited for confirmed booking #${id} (${b.title || 'Package Tour'})`,
                        status: 'COMPLETED'
                    };
                    connection.query('INSERT INTO wallet_transactions SET ?', transData, (err, result) => {
                        if (err) console.error('Error inserting wallet transaction:', err);
                        resolve(result);
                    });
                });
            }
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ status: false, msg: 'Please enter details to update.' });
        }

        const result = await updateBookingAdminModel(updateData, id);
        return res.status(200).json({ 
            status: true, 
            msg: Number(updateData.booking_status) === 2 
                ? 'Booking has been successfully confirmed & marked as booked! Agent commission credited to wallet.' 
                : 'Booking updated successfully.', 
            result: result 
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

// 4. Delete a booking
const deleteBooking = asyncHandler(async (req, res) => {
    try {
        const id = req?.body?.id || req?.query?.id;
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Please enter a valid booking ID.' });
        }
        const existingBooking = await getParticularBookingAdminModel(id);
        if (!existingBooking || existingBooking.length === 0) {
            return res.status(404).json({ status: false, msg: 'Booking not found.' });
        }

        const result = await deleteBookingAdminModel(id);
        return res.status(200).json({ status: true, msg: 'Booking deleted successfully.', result: result });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

module.exports = {
    getAllContactList,
    getAllCorporateLeadEnquiries,
    getParticularCorporateLeadEnquiry,
    updateCorporateLeadEnquiry,
    getAllHolidayEnquiries,
    getParticularHolidayEnquiry,
    updateHolidayEnquiry,
    createHolidayEnquiryWhatsAppLead,
    getAdminDashboard,
    getAllContactQueriesAdmin,
    getParticularContactQueryAdmin,
    updateContactQueryAdmin,
    deleteContactQueryAdmin,
    getAllBookings,
    getCombinedBookings,
    getParticularBooking,
    updateBooking,
    deleteBooking
}