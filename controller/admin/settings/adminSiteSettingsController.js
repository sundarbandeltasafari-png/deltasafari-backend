const asyncHandler = require('express-async-handler');
const md5 = require('md5');
const slugify = require('slugify');
const { urlDecode } = require('../../../helper/urlHelper');
const { deleteFile } = require('../../../helper/deleteHelper');
const { getParticularSiteSettingsModel, setSiteSettingsModel } = require('../../../model/admin/settings/adminSiteSettingsModel');


const getParticularSiteSettings = asyncHandler(async (req, res, next) => {
    try {
        const siteSettings = await getParticularSiteSettingsModel({ id: 1 });
        return res.status(200).json({ status: true, msg: 'Paricular site settings data.', siteSettings: siteSettings ?? siteSettings[0] })
    } catch (error) {
        next(error)
    }
})

const setSiteSettings = asyncHandler(async (req, res, next) => {
    try {
        const data = req.body;
        const payload = {
            site_title: data?.site_title,
            meta_description: data?.meta_description,
            meta_keywords: data?.meta_keywords,
            og_title: data?.og_title,
            og_description: data?.og_description,
            og_url: data?.og_url,
            og_type: data?.og_type,
            og_site_name: data?.og_site_name,
            twitter_card: data?.twitter_card,
            twitter_title: data?.twitter_title,
            twitter_description: data?.twitter_description,
            robots_meta: data?.robots_meta,
            canonical_url: data?.canonical_url,
            google_business_profile_url: data?.google_business_profile_url !== undefined ? String(data.google_business_profile_url).trim() : undefined,
            google_client_id: data?.google_client_id !== undefined ? data.google_client_id : undefined,
            google_client_secret: data?.google_client_secret !== undefined ? data.google_client_secret : undefined,
            google_auth_token: data?.google_auth_token !== undefined ? data.google_auth_token : undefined,
            enable_google_login: data?.enable_google_login !== undefined ? Number(data.enable_google_login) : undefined,
            whatsapp_access_token: data?.whatsapp_access_token !== undefined ? data.whatsapp_access_token : undefined,
            whatsapp_phone_number_id: data?.whatsapp_phone_number_id !== undefined ? data.whatsapp_phone_number_id : undefined,
            whatsapp_business_account_id: data?.whatsapp_business_account_id !== undefined ? data.whatsapp_business_account_id : undefined,
            whatsapp_verify_token: data?.whatsapp_verify_token !== undefined ? data.whatsapp_verify_token : undefined,
            whatsapp_api_version: data?.whatsapp_api_version !== undefined ? data.whatsapp_api_version : undefined,
            whatsapp_otp_enabled: data?.whatsapp_otp_enabled !== undefined ? Number(data.whatsapp_otp_enabled) : undefined,
            whatsapp_otp_template_name: data?.whatsapp_otp_template_name !== undefined ? data.whatsapp_otp_template_name : undefined,
            whatsapp_otp_template_language: data?.whatsapp_otp_template_language !== undefined ? data.whatsapp_otp_template_language : undefined,
            whatsapp_otp_template_type: data?.whatsapp_otp_template_type !== undefined ? data.whatsapp_otp_template_type : undefined,
            whatsapp_otp_expiry_minutes: data?.whatsapp_otp_expiry_minutes !== undefined ? Number(data.whatsapp_otp_expiry_minutes) : undefined,
            whatsapp_otp_fallback_sms: data?.whatsapp_otp_fallback_sms !== undefined ? Number(data.whatsapp_otp_fallback_sms) : undefined,
            whatsapp_otp_custom_text: data?.whatsapp_otp_custom_text !== undefined ? data.whatsapp_otp_custom_text : undefined
        }
        
        const perticularSiteSettings = await getParticularSiteSettingsModel({ id: 1 });
        const currentSettings = perticularSiteSettings && perticularSiteSettings.length > 0 ? perticularSiteSettings[0] : {};
        const files = req.files || {};
        if (files.site_logo && files.site_logo[0]) {
            if (currentSettings.site_logo) {
                deleteFile(currentSettings.site_logo);
            }
            payload.site_logo = files.site_logo[0].path ? files.site_logo[0].path.replace(/\\/g, '/') : files.site_logo[0].filename;
        }
        if (files.site_favicon && files.site_favicon[0]) {
            if (currentSettings.site_favicon) {
                deleteFile(currentSettings.site_favicon);
            }
            payload.site_favicon = files.site_favicon[0].path ? files.site_favicon[0].path.replace(/\\/g, '/') : files.site_favicon[0].filename;
        }
        if (files.og_image && files.og_image[0]) {
            if (currentSettings.og_image) {
                deleteFile(currentSettings.og_image);
            }
            payload.og_image = files.og_image[0].path ? files.og_image[0].path.replace(/\\/g, '/') : files.og_image[0].filename;
        }
        if (files.twitter_image && files.twitter_image[0]) {
            if (currentSettings.twitter_image) {
                deleteFile(currentSettings.twitter_image);
            }
            payload.twitter_image = files.twitter_image[0].path ? files.twitter_image[0].path.replace(/\\/g, '/') : files.twitter_image[0].filename;
        }

        const sitesettings = await setSiteSettingsModel(payload, { id: 1 });
        if (!sitesettings) {
            return res.status(400).json({ status: false, msg: 'Site Settings is not updated. Please add required fields' });
        }
        return res.status(200).json({ status: true, msg: 'Site Settings has been created successfully.' })
    } catch (error) {
        next(error)
    }
})

module.exports = {
    getParticularSiteSettings,
    setSiteSettings
}