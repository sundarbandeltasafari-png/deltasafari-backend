const asyncHandler = require('express-async-handler');
const connection = require('../../Connection');
const { createUser, setUser, setUserByOtp, getParticularUserDetails } = require('../../model/auth/authModel');
const md5 = require('md5');
const { getToken } = require('../../middleware/jwtMiddleware');
const { sendOtp, validateEmail, isValidPhoneNumber, generateReferralCode } = require('../../helper/serviceHelper');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID ? process.env.GOOGLE_CLIENT_ID.trim() : undefined);

/**
 * Register user via WhatsApp number or Email
 */
const register = asyncHandler(async (req, res) => {
    try {
        const body = req?.body;
        const regChannel = (body?.reg_channel || body?.channel || '').toLowerCase();
        let isWhatsApp = regChannel === 'whatsapp';

        let inputEmail = (body?.email || '').toString().trim();
        let inputPhone = (body?.phone || body?.whatsapp_number || body?.mobile || '').toString().trim();

        // If email string is actually a phone number, or regChannel is whatsapp with phone in email field
        if (!isWhatsApp && !validateEmail(inputEmail) && (isValidPhoneNumber(inputEmail) || /^\+?[0-9]{10,14}$/.test(inputEmail.replace(/[\s-]/g, '')))) {
            inputPhone = inputPhone || inputEmail;
            inputEmail = '';
            isWhatsApp = true;
        } else if (isWhatsApp && !inputPhone && inputEmail) {
            inputPhone = inputEmail;
            inputEmail = '';
        }

        // Clean phone number (strip non-digits and normalize +91/91 for 10-digit Indian numbers)
        let cleanPhone = inputPhone.replace(/[^\d+]/g, '');
        if (cleanPhone.startsWith('+91') && cleanPhone.length === 13) cleanPhone = cleanPhone.slice(3);
        else if (cleanPhone.startsWith('91') && cleanPhone.length === 12) cleanPhone = cleanPhone.slice(2);
        else if (cleanPhone.startsWith('+')) cleanPhone = cleanPhone.slice(1);

        const channel = isWhatsApp ? 'whatsapp' : 'email';

        if (channel === 'whatsapp') {
            if (!cleanPhone || cleanPhone.length < 10) {
                return res.status(400).json({ status: false, msg: 'Please enter a valid 10-digit WhatsApp number.' });
            }
        } else {
            if (!inputEmail || !validateEmail(inputEmail)) {
                return res.status(400).json({ status: false, msg: 'Please enter a valid email address.' });
            }
        }

        if (!body?.password || body.password.length < 6) {
            return res.status(400).json({ status: false, msg: 'Password must be at least 6 characters long.' });
        }

        // Check if user already exists
        let user = [];
        if (channel === 'whatsapp') {
            user = await getParticularUserDetails({ phone: cleanPhone }, inputEmail ? { email: inputEmail } : null);
        } else {
            user = await getParticularUserDetails({ email: inputEmail }, cleanPhone ? { phone: cleanPhone } : null);
        }

        if (user && user.length > 0) {
            const existingUser = user[0];
            // If already verified active user
            if (existingUser.status == 1) {
                return res.status(400).json({
                    status: false,
                    msg: channel === 'whatsapp'
                        ? 'An account with this WhatsApp number already exists. Please log in.'
                        : 'An account with this email address already exists. Please log in.'
                });
            }

            // Unverified user requesting new OTP
            const otp = Math.floor(100000 + Math.random() * 900000);
            await setUser(
                { otp: otp, notification_channel: channel, password: md5(body.password) },
                channel === 'whatsapp' ? cleanPhone : inputEmail
            );

            const target = channel === 'whatsapp' ? cleanPhone : inputEmail;
            const fullName = `${body?.first_name || existingUser.first_name || ''} ${body?.last_name || existingUser.last_name || ''}`.trim() || 'Valued Traveler';
            sendOtp(target, fullName, otp, 'register', channel);

            return res.status(200).json({
                status: true,
                channel: channel,
                identifier: target,
                msg: channel === 'whatsapp'
                    ? 'A verification code has been sent to your WhatsApp number. Please enter it to verify your account.'
                    : 'A verification code has been sent to your email. Please enter it to verify your account.'
            });
        }

        // Resolve referrer if referral_code or ref is provided
        let referredById = null;
        const refCode = (body?.referral_code || body?.ref || body?.referralCode || '').toString().trim().toUpperCase();
        if (refCode) {
            const referrerRows = await new Promise((resolve) => {
                connection.query('SELECT id FROM user_master WHERE UPPER(referral_code) = ? LIMIT 1', [refCode], (err, rows) => {
                    resolve(rows || []);
                });
            });
            if (referrerRows && referrerRows.length > 0) {
                referredById = referrerRows[0].id;
            }
        }

        const myReferralCode = 'DS-' + generateReferralCode(6).toUpperCase();
        const userTypeNum = Number(body?.user_type) || 1;
        const isAgentReg = userTypeNum === 3;
        const initialStatus = 0; // Requires OTP verification

        const otp = Math.floor(100000 + Math.random() * 900000);
        const userData = {
            first_name: body?.first_name || '',
            last_name: body?.last_name || '',
            email: inputEmail || null,
            phone: cleanPhone || null,
            password: md5(body?.password),
            otp: otp,
            user_type: userTypeNum,
            referral_code: myReferralCode,
            referred_by_id: referredById,
            status: initialStatus,
            notification_channel: channel
        };

        const createResult = await createUser(userData);
        const newUserId = createResult?.insertId || null;

        const target = channel === 'whatsapp' ? cleanPhone : inputEmail;
        const fullName = `${body?.first_name || ''} ${body?.last_name || ''}`.trim() || 'Valued Traveler';
        sendOtp(target, fullName, otp, 'register', channel);

        return res.status(201).json({
            status: true,
            user_id: newUserId,
            channel: channel,
            identifier: target,
            msg: channel === 'whatsapp'
                ? 'WhatsApp verification code sent! Please enter the 6-digit code received on WhatsApp.'
                : 'Registration verification code sent! Please enter the 6-digit code sent to your email.'
        });
    } catch (error) {
        console.error("Register Error:", error);
        return res.status(500).json({ status: false, msg: 'Something went wrong, please try again later.' });
    }
});

const registerOtpValidate = asyncHandler(async (req, res) => {
    const body = req?.body;
    try {
        const identifier = (body?.identifier || body?.email || body?.phone || '').toString().trim();
        const otp = (body?.otp || '').toString().trim();

        if (!identifier || !otp) {
            return res.status(400).json({ status: false, msg: 'Phone/Email and OTP are required.' });
        }

        let cleanPhone = identifier.replace(/[^\d+]/g, '');
        if (cleanPhone.startsWith('+91') && cleanPhone.length === 13) cleanPhone = cleanPhone.slice(3);
        else if (cleanPhone.startsWith('91') && cleanPhone.length === 12) cleanPhone = cleanPhone.slice(2);
        else if (cleanPhone.startsWith('+')) cleanPhone = cleanPhone.slice(1);

        const user = await getParticularUserDetails(
            { email: identifier, otp: otp },
            { phone: cleanPhone || identifier, otp: otp }
        );

        if (!user || user.length === 0) {
            return res.status(400).json({ status: false, msg: 'Invalid or expired OTP. Please check the code and try again.' });
        }

        const foundUser = user[0];
        const isAgent = Number(foundUser.user_type) === 3;
        const newStatus = isAgent ? 0 : 1;

        await setUser({ status: newStatus, otp: '' }, foundUser.email || foundUser.phone);

        const userDetails = {
            id: foundUser.id,
            first_name: foundUser.first_name,
            last_name: foundUser.last_name,
            email: foundUser.email,
            phone: foundUser.phone,
            user_type: foundUser.user_type,
            notification_channel: foundUser.notification_channel || 'email'
        };

        const tokenData = getToken(userDetails);

        if (isAgent) {
            return res.status(200).json({
                status: true,
                isAgent: true,
                msg: 'WhatsApp/Email verified! Your Agent Partner account is currently pending Admin verification and activation.'
            });
        }

        return res.status(200).json({
            status: true,
            msg: 'Registration verified successfully! Welcome to Delta Safari.',
            token: tokenData?.token,
            userDetails: userDetails
        });
    } catch (error) {
        console.error("registerOtpValidate Error:", error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

const login = asyncHandler(async (req, res) => {
    try {
        const body = req?.body;
        const credential = (body?.email || body?.phone || '').toString().trim();
        if (!credential || !body?.password) {
            return res.status(400).json({ status: false, msg: 'Please provide user email/phone and password.' });
        }

        let cleanPhone = credential.replace(/[^\d+]/g, '');
        if (cleanPhone.startsWith('+91') && cleanPhone.length === 13) cleanPhone = cleanPhone.slice(3);
        else if (cleanPhone.startsWith('91') && cleanPhone.length === 12) cleanPhone = cleanPhone.slice(2);
        else if (cleanPhone.startsWith('+')) cleanPhone = cleanPhone.slice(1);

        const userdata = await getParticularUserDetails(
            { email: credential, password: md5(body?.password) },
            { phone: cleanPhone || credential, password: md5(body?.password) }
        );

        if (!userdata || userdata.length === 0) {
            return res.status(400).json({ status: false, msg: 'User credentials are not valid.' });
        }
        const user = userdata[0];

        // Agent Account Verification Check (user_type === 3)
        if (Number(user.user_type) === 3 && Number(user.status) !== 1) {
            return res.status(403).json({
                status: false,
                msg: 'Your Agent Partner account is currently pending Admin verification and activation. Please wait for Admin approval before logging in.'
            });
        }

        if (user.status == 1) {
            const userDetails = {
                id: user?.id,
                first_name: user?.first_name,
                last_name: user?.last_name,
                email: user?.email,
                phone: user?.phone,
                user_type: user?.user_type,
                notification_channel: user?.notification_channel || 'email'
            };
            const loginToken = getToken(userDetails);
            return res.status(200).json({
                status: true,
                otpVerify: false,
                msg: 'User has been logged in successfully!',
                token: loginToken?.token,
                userDetails: userDetails
            });
        } else if (user.status == 0) {
            const otp = Math.floor(100000 + Math.random() * 900000);
            const userChannel = user.notification_channel || (isValidPhoneNumber(user.phone) ? 'whatsapp' : 'email');
            const target = userChannel === 'whatsapp' ? (user.phone || credential) : (user.email || credential);

            await setUser({ otp: otp }, user.email || user.phone);
            sendOtp(target, `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Valued Traveler', otp, 'register', userChannel);

            return res.status(200).json({
                status: true,
                otpVerify: true,
                channel: userChannel,
                identifier: target,
                msg: userChannel === 'whatsapp'
                    ? 'Please validate your WhatsApp OTP to complete registration.'
                    : 'Please validate your email OTP to login.'
            });
        }
    } catch (error) {
        console.error("Login Error:", error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

const resetPasswordLink = asyncHandler(async (req, res) => {
    const identifier = (req?.body?.identifier || req?.body?.email || req?.body?.phone || '').toString().trim();
    if (!identifier) {
        return res.status(400).json({ status: false, msg: 'Please enter your registered email address or WhatsApp number.' });
    }

    let cleanPhone = identifier.replace(/[^\d+]/g, '');
    if (cleanPhone.startsWith('+91') && cleanPhone.length === 13) cleanPhone = cleanPhone.slice(3);
    else if (cleanPhone.startsWith('91') && cleanPhone.length === 12) cleanPhone = cleanPhone.slice(2);
    else if (cleanPhone.startsWith('+')) cleanPhone = cleanPhone.slice(1);

    const isEmailInput = validateEmail(identifier);
    const cleanDigits = identifier.replace(/\D/g, '');
    const isPhoneInput = !isEmailInput && (cleanDigits.length >= 10 && cleanDigits.length <= 13);

    try {
        let user = await getParticularUserDetails(
            { email: identifier },
            { phone: cleanPhone || identifier }
        );

        if ((!user || user.length === 0) && cleanPhone && cleanPhone.length === 10) {
            user = await getParticularUserDetails(
                { phone: `+91${cleanPhone}` },
                { phone: `91${cleanPhone}` }
            );
        }

        if (user && user.length > 0) {
            const foundUser = user[0];
            const otp = Math.floor(100000 + Math.random() * 900000);
            await setUser({ otp: otp }, foundUser.email || foundUser.phone);

            const reqChannel = (req?.body?.channel || '').toString().toLowerCase();
            let userChannel = 'email';

            if (reqChannel === 'whatsapp' || reqChannel === 'email') {
                userChannel = reqChannel;
            } else if (isPhoneInput) {
                userChannel = 'whatsapp';
            } else if (isEmailInput) {
                userChannel = 'email';
            } else if (foundUser.notification_channel) {
                userChannel = foundUser.notification_channel;
            } else if (foundUser.phone && !foundUser.email) {
                userChannel = 'whatsapp';
            } else {
                userChannel = 'email';
            }

            if (userChannel === 'whatsapp' && !foundUser.phone && !cleanPhone && foundUser.email) {
                userChannel = 'email';
            } else if (userChannel === 'email' && !foundUser.email && (foundUser.phone || cleanPhone)) {
                userChannel = 'whatsapp';
            }

            const target = userChannel === 'whatsapp' 
                ? (foundUser.phone || cleanPhone) 
                : (foundUser.email || identifier);

            const recipientName = foundUser.first_name 
                ? `${foundUser.first_name} ${foundUser.last_name || ''}`.trim() 
                : (foundUser.name || 'Valued Traveler');

            sendOtp(target, recipientName, otp, 'reset', userChannel);

            return res.status(200).json({
                status: true,
                channel: userChannel,
                identifier: target,
                msg: userChannel === 'whatsapp'
                    ? 'Password reset OTP has been sent to your WhatsApp number successfully!'
                    : 'Password reset OTP has been sent to your email address successfully!'
            });
        } else {
            return res.status(404).json({
                status: false,
                msg: 'No account found with this email or WhatsApp number. Please check and try again.'
            });
        }
    } catch (error) {
        console.error('resetPasswordLink Error:', error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

const verifyResetOtp = asyncHandler(async (req, res) => {
    const identifier = (req?.body?.identifier || req?.body?.email || req?.body?.phone || '').toString().trim();
    const otp = (req?.body?.otp || '').toString().trim();
    if (!identifier || !otp) {
        return res.status(400).json({ status: false, msg: 'Phone/Email and OTP are required.' });
    }

    let cleanPhone = identifier.replace(/[^\d+]/g, '');
    if (cleanPhone.startsWith('+91') && cleanPhone.length === 13) cleanPhone = cleanPhone.slice(3);
    else if (cleanPhone.startsWith('91') && cleanPhone.length === 12) cleanPhone = cleanPhone.slice(2);
    else if (cleanPhone.startsWith('+')) cleanPhone = cleanPhone.slice(1);

    try {
        let user = await getParticularUserDetails(
            { email: identifier, otp: otp },
            { phone: cleanPhone || identifier, otp: otp }
        );

        if ((!user || user.length === 0) && cleanPhone && cleanPhone.length === 10) {
            user = await getParticularUserDetails(
                { phone: `+91${cleanPhone}`, otp: otp },
                { phone: `91${cleanPhone}`, otp: otp }
            );
        }

        if (user && user.length > 0) {
            return res.status(200).json({ status: true, msg: 'OTP verified successfully! Please enter your new password.' });
        } else {
            return res.status(400).json({ status: false, msg: 'Invalid or expired OTP. Please check the code and try again.' });
        }
    } catch (error) {
        console.error('verifyResetOtp Error:', error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

const resetPassword = asyncHandler(async (req, res) => {
    const body = req?.body;
    const identifier = (body?.identifier || body?.email || body?.phone || '').toString().trim();
    const otp = (body?.otp || '').toString().trim();
    const password = body?.password || '';
    const confirmPassword = body?.confirmPassword || body?.password || '';

    if (!identifier || !otp) {
        return res.status(400).json({ status: false, msg: 'Phone/Email and OTP are required.' });
    }

    if (!password) {
        return res.status(400).json({ status: false, msg: 'Please provide new password.' });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({ status: false, msg: 'Password and Confirm Password do not match.' });
    }

    if (password.length < 6) {
        return res.status(400).json({ status: false, msg: 'Password must be at least 6 characters long.' });
    }

    let cleanPhone = identifier.replace(/[^\d+]/g, '');
    if (cleanPhone.startsWith('+91') && cleanPhone.length === 13) cleanPhone = cleanPhone.slice(3);
    else if (cleanPhone.startsWith('91') && cleanPhone.length === 12) cleanPhone = cleanPhone.slice(2);
    else if (cleanPhone.startsWith('+')) cleanPhone = cleanPhone.slice(1);

    try {
        let user = await getParticularUserDetails(
            { email: identifier, otp: otp },
            { phone: cleanPhone || identifier, otp: otp }
        );

        if ((!user || user.length === 0) && cleanPhone && cleanPhone.length === 10) {
            user = await getParticularUserDetails(
                { phone: `+91${cleanPhone}`, otp: otp },
                { phone: `91${cleanPhone}`, otp: otp }
            );
        }

        if (user && user.length > 0) {
            const foundUser = user[0];
            const targetKey = foundUser.email || foundUser.phone;
            await setUserByOtp({ password: md5(password) }, targetKey, otp);
            await setUser({ otp: '' }, targetKey);
            return res.status(200).json({ status: true, msg: 'Your password has been reset successfully! You can now log in.' });
        } else {
            return res.status(400).json({ status: false, msg: 'Invalid or expired OTP. Please request a new OTP.' });
        }
    } catch (error) {
        console.error('resetPassword Error:', error);
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' });
    }
});

const resendResetOtp = asyncHandler(async (req, res) => {
    const identifier = (req?.body?.identifier || req?.body?.email || req?.body?.phone || '').toString().trim();
    if (!identifier) {
        return res.status(400).json({ status: false, msg: 'Please enter your email address or WhatsApp number.' });
    }

    let cleanPhone = identifier.replace(/[^\d+]/g, '');
    if (cleanPhone.startsWith('+91') && cleanPhone.length === 13) cleanPhone = cleanPhone.slice(3);
    else if (cleanPhone.startsWith('91') && cleanPhone.length === 12) cleanPhone = cleanPhone.slice(2);
    else if (cleanPhone.startsWith('+')) cleanPhone = cleanPhone.slice(1);

    const isEmailInput = validateEmail(identifier);
    const cleanDigits = identifier.replace(/\D/g, '');
    const isPhoneInput = !isEmailInput && (cleanDigits.length >= 10 && cleanDigits.length <= 13);

    try {
        let user = await getParticularUserDetails(
            { email: identifier },
            { phone: cleanPhone || identifier }
        );

        if ((!user || user.length === 0) && cleanPhone && cleanPhone.length === 10) {
            user = await getParticularUserDetails(
                { phone: `+91${cleanPhone}` },
                { phone: `91${cleanPhone}` }
            );
        }

        if (!user || user.length === 0) {
            return res.status(404).json({ status: false, msg: 'No account found with this identifier.' });
        }
        const foundUser = user[0];
        const otp = Math.floor(100000 + Math.random() * 900000);
        await setUser({ otp: otp }, foundUser.email || foundUser.phone);

        const reqChannel = (req?.body?.channel || '').toString().toLowerCase();
        let userChannel = 'email';

        if (reqChannel === 'whatsapp' || reqChannel === 'email') {
            userChannel = reqChannel;
        } else if (isPhoneInput) {
            userChannel = 'whatsapp';
        } else if (isEmailInput) {
            userChannel = 'email';
        } else if (foundUser.notification_channel) {
            userChannel = foundUser.notification_channel;
        } else if (foundUser.phone && !foundUser.email) {
            userChannel = 'whatsapp';
        } else {
            userChannel = 'email';
        }

        if (userChannel === 'whatsapp' && !foundUser.phone && !cleanPhone && foundUser.email) {
            userChannel = 'email';
        } else if (userChannel === 'email' && !foundUser.email && (foundUser.phone || cleanPhone)) {
            userChannel = 'whatsapp';
        }

        const target = userChannel === 'whatsapp' 
            ? (foundUser.phone || cleanPhone) 
            : (foundUser.email || identifier);

        const recipientName = foundUser.first_name 
            ? `${foundUser.first_name} ${foundUser.last_name || ''}`.trim() 
            : (foundUser.name || 'Valued Traveler');

        sendOtp(target, recipientName, otp, 'reset', userChannel);

        return res.status(200).json({
            status: true,
            channel: userChannel,
            identifier: target,
            msg: userChannel === 'whatsapp'
                ? 'A new password reset OTP has been sent to your WhatsApp number.'
                : 'A new password reset OTP has been sent to your email.'
        });
    } catch (err) {
        console.error('resendResetOtp Error:', err);
        return res.status(500).json({ status: false, msg: 'Failed to resend OTP. Please try again.' });
    }
});

const resendOtp = asyncHandler(async (req, res) => {
    const body = req?.body;
    const identifier = (body?.identifier || body?.email || body?.phone || '').toString().trim();
    if (!identifier) {
        return res.status(400).json({ status: false, msg: 'Please enter your registered email address or WhatsApp number.' });
    }

    let cleanPhone = identifier.replace(/[^\d+]/g, '');
    if (cleanPhone.startsWith('+91') && cleanPhone.length === 13) cleanPhone = cleanPhone.slice(3);
    else if (cleanPhone.startsWith('91') && cleanPhone.length === 12) cleanPhone = cleanPhone.slice(2);
    else if (cleanPhone.startsWith('+')) cleanPhone = cleanPhone.slice(1);

    const isEmailInput = validateEmail(identifier);
    const cleanDigits = identifier.replace(/\D/g, '');
    const isPhoneInput = !isEmailInput && (cleanDigits.length >= 10 && cleanDigits.length <= 13);

    try {
        let user = await getParticularUserDetails(
            { email: identifier },
            { phone: cleanPhone || identifier }
        );

        if ((!user || user.length === 0) && cleanPhone && cleanPhone.length === 10) {
            user = await getParticularUserDetails(
                { phone: `+91${cleanPhone}` },
                { phone: `91${cleanPhone}` }
            );
        }

        if (!user || user.length === 0) {
            return res.status(404).json({ status: false, msg: 'No account found with this identifier.' });
        }
        const foundUser = user[0];
        const otp = Math.floor(100000 + Math.random() * 900000);
        await setUser({ otp: otp }, foundUser.email || foundUser.phone);

        const reqChannel = (req?.body?.channel || '').toString().toLowerCase();
        let userChannel = 'email';

        if (reqChannel === 'whatsapp' || reqChannel === 'email') {
            userChannel = reqChannel;
        } else if (isPhoneInput) {
            userChannel = 'whatsapp';
        } else if (isEmailInput) {
            userChannel = 'email';
        } else if (foundUser.notification_channel) {
            userChannel = foundUser.notification_channel;
        } else if (foundUser.phone && !foundUser.email) {
            userChannel = 'whatsapp';
        } else {
            userChannel = 'email';
        }

        if (userChannel === 'whatsapp' && !foundUser.phone && !cleanPhone && foundUser.email) {
            userChannel = 'email';
        } else if (userChannel === 'email' && !foundUser.email && (foundUser.phone || cleanPhone)) {
            userChannel = 'whatsapp';
        }

        const target = userChannel === 'whatsapp' 
            ? (foundUser.phone || cleanPhone) 
            : (foundUser.email || identifier);

        const recipientName = foundUser.first_name 
            ? `${foundUser.first_name} ${foundUser.last_name || ''}`.trim() 
            : (foundUser.name || 'Valued Traveler');

        sendOtp(target, recipientName, otp, 'register', userChannel);

        return res.status(200).json({
            status: true,
            channel: userChannel,
            identifier: target,
            msg: userChannel === 'whatsapp'
                ? 'A new verification OTP has been sent to your WhatsApp number.'
                : 'A new verification OTP has been sent to your email.'
        });
    } catch (err) {
        console.error('resendOtp Error:', err);
        return res.status(500).json({ status: false, msg: 'Failed to resend OTP.' });
    }
});



// Login Code ....
const loginOTP = asyncHandler(async (req, res) => {
    const body = req?.body
    if (!body?.loginWithOtp) {
        if (!body?.email && !body?.password) {
            return res.status(500).json({ status: false, msg: 'User credentials is not valid.' });
        }
        var user = [];
        try {
            user = await getParticularUserDetails({ email: body?.email, password: md5(body?.password) }, { phone: body?.email, password: md5(body?.password) });
        } catch (err) {
            return res.status(500).json({ status: false, msg: 'User credentials is not valid.' })
        }
        if (user.length > 0 && user[0].status == 1) {
            const userDetails = { id: user[0]?.id, first_name: user[0]?.first_name, last_name: user[0]?.last_name, email: user[0]?.email, phone: user[0]?.phone }
            const loginToken = getToken(userDetails);
            return res.status(200).json({ status: true, otpVerify: false, msg: 'User has been logged in successfully!', token: loginToken?.token, userDetails: userDetails });
        }
    }
    else {
        var user = [];
        try {
            user = await getParticularUserDetails({ email: body?.email }, { phone: body?.email });
        } catch (err) {
            return res.status(500).json({ status: false, msg: 'User credentials is not valid.' })
        }
        const otp = Math.floor(100000 + Math.random() * 900000);
        await setUser({ otp: otp }, user[0]?.email ? user[0]?.email : user[0]?.phone);
        sendOtp(user[0]?.email ? user[0]?.email : user[0]?.phone, `${user[0]?.first_name} ${user[0]?.last_name}`, otp, 'login-otp');
        return res.status(200).json({ status: true, otpVerify: true, msg: 'Please verify OTP to login.' })
    }
})
const loginOtpValidate = asyncHandler(async (req, res) => {
    const body = req?.body
    try {
        const user = await getParticularUserDetails({ email: body?.email, otp: body?.otp }, { phone: body?.email, otp: body?.otp });
        if (user.length > 0) {
            await setUser({ status: 1 }, body?.email);
            await setUser({ otp: '' }, body?.email);
            const userDetails = { id: user[0]?.id, first_name: user[0]?.first_name, last_name: user[0]?.last_name, email: user[0]?.email, phone: user[0]?.phone }
            const loginToken = getToken(userDetails);
            return res.status(200).json({ status: true, userVerified: 'verified', msg: 'User has been logged in successfully!', token: loginToken?.token, userDetails: userDetails })
        } else {
            return res.status(200).json({ status: false, msg: 'Invalid otp! Please try again.' })
        }
    } catch (error) {
        console.log(error)
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' })
    }
})



const googleLogin = asyncHandler(async (req, res) => {
    try {
        const body = req?.body || {};
        const token = body?.token || body?.credential || body?.idToken;
        const type = Number(body?.type) || 1; // 1 = Customer, 2 = Corporate, 3 = Agent

        let email = body?.email;
        let first_name = body?.first_name;
        let last_name = body?.last_name;
        let google_id = body?.google_id;

        if (!token) {
            return res.status(400).json({ status: false, msg: 'Google authorization credential/token is required for backend validation.' });
        }

        // Backend validation of Google ID token with Google's public key certificate
        try {
            // Dynamically resolve Google Client ID from database site_settings or .env
            let activeClientId = process.env.GOOGLE_CLIENT_ID ? process.env.GOOGLE_CLIENT_ID.trim() : undefined;
            try {
                const siteSettingsRows = await new Promise((resolve) => {
                    connection.query('SELECT google_client_id, google_auth_token FROM site_settings WHERE id = 1 LIMIT 1', (err, rows) => {
                        resolve(rows || []);
                    });
                });
                if (siteSettingsRows && siteSettingsRows.length > 0 && siteSettingsRows[0].google_client_id) {
                    activeClientId = siteSettingsRows[0].google_client_id.trim();
                }
            } catch (dbErr) {
                console.warn('Error fetching google_client_id from site_settings:', dbErr.message);
            }

            const dynamicClient = activeClientId ? new OAuth2Client(activeClientId) : googleClient;
            const ticket = await dynamicClient.verifyIdToken({
                idToken: token,
                audience: activeClientId || undefined
            });
            const payload = ticket.getPayload();
            if (!payload || !payload.email) {
                return res.status(400).json({ status: false, msg: 'Invalid Google token payload. Email missing from token.' });
            }
            if (payload.email_verified === false) {
                return res.status(400).json({ status: false, msg: 'Google account email is not verified.' });
            }

            email = payload.email;
            first_name = payload.given_name || payload.name?.split(' ')[0] || email.split('@')[0];
            last_name = payload.family_name || payload.name?.split(' ').slice(1).join(' ') || '';
            google_id = payload.sub;
        } catch (authErr) {
            console.error('Google ID token verification failed:', authErr.message);
            return res.status(401).json({ status: false, msg: `Google OAuth verification failed: ${authErr.message}` });
        }

        if (!email || !validateEmail(email)) {
            return res.status(400).json({ status: false, msg: 'Valid email is required for Google login.' });
        }

        let userList = await getParticularUserDetails({ email: email }, { phone: email });
        let user;

        if (userList && userList.length > 0) {
            user = userList[0];
            if (!user.user_type) {
                await setUser({ user_type: type }, email);
                user.user_type = type;
            }
        } else {
            // Resolve referrer if referral_code or ref is provided
            let referredById = null;
            const refCode = (body?.referral_code || body?.ref || body?.referralCode || '').toString().trim().toUpperCase();
            if (refCode) {
                const referrerRows = await new Promise((resolve) => {
                    connection.query('SELECT id FROM user_master WHERE UPPER(referral_code) = ? LIMIT 1', [refCode], (err, rows) => {
                        resolve(rows || []);
                    });
                });
                if (referrerRows.length > 0) {
                    referredById = referrerRows[0].id;
                }
            }

            const myReferralCode = 'DS-' + generateReferralCode(6).toUpperCase();

            const userData = {
                first_name: first_name || body?.name?.split(' ')[0] || email.split('@')[0],
                last_name: last_name || body?.name?.split(' ').slice(1).join(' ') || '',
                email: email,
                phone: body?.phone || '',
                user_type: type,
                google_id: google_id || '',
                referral_code: myReferralCode,
                referred_by_id: referredById,
                status: 1
            };
            await createUser(userData);
            const freshUserList = await getParticularUserDetails({ email: email }, { phone: email });
            user = freshUserList[0] || userData;
        }

        const userDetails = {
            id: user?.id,
            first_name: user?.first_name,
            last_name: user?.last_name,
            email: user?.email,
            phone: user?.phone,
            user_type: type
        };

        const loginToken = getToken(userDetails);
        const typeLabel = type === 1 ? 'Customer' : type === 2 ? 'Corporate' : 'Agent';

        return res.status(200).json({
            status: true,
            msg: `Google login successful as ${typeLabel}!`,
            token: loginToken?.token,
            userDetails: userDetails
        });
    } catch (error) {
        console.error('Google Auth Error:', error);
        return res.status(500).json({ status: false, msg: 'Google Auth failed. Please try again.' });
    }
});

module.exports = { 
    register, 
    registerOtpValidate, 
    login, 
    loginOtpValidate, 
    resetPasswordLink, 
    verifyResetOtp,
    resetPassword, 
    resendResetOtp,
    resendOtp, 
    googleLogin 
};