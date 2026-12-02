const asyncHandler = require('express-async-handler');
const md5 = require('md5');
const fs = require('fs');
const path = require('path');
const { getAllPackageTypesModel, createPackageModel, createPackageAssetsModel, createPackageItinerariesModel, createPackagePoliciesModel, getAllPackageModel, getAllPackageItinerariesModel, getAllPackageAssetsModel, getAllPackagePoliciesModel, setPackageModel, getParticularPackageModel, deletePoliciesModel, deleteItinerariesModel, deleteAssets, deletePackageModel, getAllBookingsModel, getRawPackageByIdModel, checkDuplicateSlugModel, getDefaultPoliciesModel, setDefaultPoliciesModel } = require('../../../model/admin/package/adminPackageModel');
const { getPackageReferenceHotelsModel, linkPackageToHotels } = require('../../../model/admin/service/adminHotelModel');
const slugify = require('slugify');
const { urlDecode } = require('../../../helper/urlHelper');
const { deleteFile } = require('../../../helper/deleteHelper');

const decodeTextField = (val) => {
    if (val === null || val === undefined) return '';
    if (typeof val === 'string') return val;
    if (Buffer.isBuffer(val)) return val.toString('utf8');
    if (typeof val === 'object') {
        if (val.type === 'Buffer' && Array.isArray(val.data)) {
            return Buffer.from(val.data).toString('utf8');
        }
        if (ArrayBuffer.isView(val)) {
            return Buffer.from(val.buffer, val.byteOffset, val.byteLength).toString('utf8');
        }
        if (typeof val.html === 'string') return val.html;
        if (typeof val.content === 'string') return val.content;
        if (typeof val.details === 'string') return val.details;
        if (typeof val.text === 'string') return val.text;
        return '';
    }
    return String(val);
};


const getAllPackageType = asyncHandler(async (req, res, next) => {
    try {
        const packageTypes = await getAllPackageTypesModel({ status: 1 });
        return res.status(200).json({ status: true, msg: 'All PackageTypes..', packageTypes: packageTypes })
    } catch (error) {
        next(error)
    }
})

const createPackage = asyncHandler(async (req, res, next) => {
    try {
        const body = req.body;
        const generatedSlug = body?.slug
            ? slugify(body.slug, { replacement: '-', remove: undefined, lower: true, strict: false, locale: 'vi', trim: true })
            : (slugify(body?.name || '', { replacement: '-', remove: undefined, lower: true, strict: false, locale: 'vi', trim: true }) || Date.now().toString());

        // Check if slug or title already exists
        const existingPackage = await checkDuplicateSlugModel(generatedSlug, null, body?.name);
        if (existingPackage) {
            if (req.files) {
                if (req.files['images[]']) req.files['images[]'].forEach(file => deleteFile(file.path));
                if (req.files['videos[]']) req.files['videos[]'].forEach(file => deleteFile(file.path));
            }
            return res.status(200).json({
                status: false,
                isDuplicateSlug: true,
                msg: `A package with this title or slug already exists ("${existingPackage.title}"). Please choose a unique package title.`
            });
        }

        const normalizePlatform = (val) => {
            const cleaned = String(val || '').trim().toLowerCase();
            return ['both', 'deltasafari', 'sundarban'].includes(cleaned) ? cleaned : 'both';
        };
        const toArray = (val) => {
            if (val === undefined || val === null || val === '') return [];
            return Array.isArray(val) ? val : [val];
        };
        const rawInclusions = toArray(body?.inclusions ?? body?.['inclusions[]']);
        const rawExclusions = toArray(body?.exclusions ?? body?.['exclusions[]']);
        const rawDays = toArray(body?.days ?? body?.['days[]']);
        const rawPolicies = toArray(body?.policies ?? body?.['policies[]']);
        const parsedCategory = body?.category ? Number(body.category) : 1;
        const resolvedPkgType = body?.pkg_type
            ? Number(body.pkg_type)
            : (parsedCategory === 3 ? 2 : 1);

        const payload = {
            title: body?.name,
            description: body?.description,
            sort_order: Number(body?.sort_order) || 1,
            meta_title: body?.meta_title,
            meta_description: body?.meta_description,
            tags: Array.isArray(body?.tags) ? body.tags.join(',') : body?.tags,
            slug: generatedSlug,
            to_destination: body?.to_destination,
            from_destination: body?.from_destination,
            city: body?.city && !isNaN(Number(body.city)) && Number(body.city) > 0 ? Number(body.city) : null,
            duration_days: Number(body?.duration_days) || 1,
            duration_nights: Number(body?.duration_nights) || 0,
            base_price: Number(body?.base_price) || 0,
            discount: Number(body?.discount) || 0,
            discount_type: body?.discount_type || 'percentage',
            actual_price: Number(body?.actual_price) || Number(body?.base_price) || 0,
            agent_discount: Number(body?.agent_discount) || 0,
            agent_actual_price: Number(body?.agent_actual_price) || Number(body?.actual_price) || Number(body?.base_price) || 0,
            user_commission: body?.user_commission !== undefined ? Number(body.user_commission) : 500.00,
            package_type: parsedCategory,
            pkg_type: resolvedPkgType,
            platform: normalizePlatform(body?.platform),
            status: body?.status !== undefined && body?.status !== '' ? Number(body.status) : 1,
            inclusions: JSON.stringify(rawInclusions),
            exclusions: JSON.stringify(rawExclusions)
        };
        const package = await createPackageModel(payload);
        if (!package.insertId) {
            const error = new Error('Package is not created. Please add required fields');
            res.status(401);
            return next(error);
        }

        const itinerariesResponse = rawDays.length > 0
            ? await Promise.all(rawDays.map(async (dayData, idx) => {
                const day = typeof dayData === 'string' ? JSON.parse(dayData) : dayData;
                const dayNumber = Number(day?.dayNumber || day?.day_number) || (idx + 1);
                const itineraries = {
                    package_id: package.insertId,
                    day_number: dayNumber,
                    title: decodeTextField(day?.title),
                    roadmap: typeof day?.roadmap === 'string' ? day.roadmap : JSON.stringify(Array.isArray(day?.roadmap) ? day.roadmap : []),
                    details: decodeTextField(day?.details)
                };
                return await createPackageItinerariesModel(itineraries);
            }))
            : [];

        const policiesResponse = rawPolicies.length > 0
            ? await Promise.all(rawPolicies.map(async (policyData) => {
                const policy = typeof policyData === 'string' ? JSON.parse(policyData) : policyData;
                const policies = {
                    package_id: package.insertId,
                    title: policy?.title,
                    bullets: JSON.stringify(policy?.bullets || [])
                };
                return await createPackagePoliciesModel(policies);
            }))
            : [];

        const uploadedImages = req.files?.['images[]'] || [];
        const uploadedVideos = req.files?.['videos[]'] || [];
        const imageAssets = uploadedImages.length > 0
            ? await Promise.all(uploadedImages.map(async (imageFile) => {
                return await createPackageAssetsModel({
                    path: String(imageFile.path || '').replace(/\\/g, '/'),
                    package_id: package.insertId,
                    type: 1,
                    status: 1
                });
            }))
            : [];
        const videoAssets = uploadedVideos.length > 0
            ? await Promise.all(uploadedVideos.map(async (videoFile) => {
                return await createPackageAssetsModel({
                    path: String(videoFile.path || '').replace(/\\/g, '/'),
                    package_id: package.insertId,
                    type: 2,
                    status: 1
                });
            }))
            : [];

        // Link Reference Hotels
        let hotelIds = [];
        if (body?.hotel_ids) {
            if (Array.isArray(body.hotel_ids)) {
                hotelIds = body.hotel_ids.map(Number).filter(Boolean);
            } else if (typeof body.hotel_ids === 'string') {
                try {
                    hotelIds = JSON.parse(body.hotel_ids).map(Number).filter(Boolean);
                } catch (e) {
                    hotelIds = body.hotel_ids.split(',').map(s => Number(s.trim())).filter(Boolean);
                }
            }
        } else if (body?.reference_hotels) {
            if (Array.isArray(body.reference_hotels)) {
                hotelIds = body.reference_hotels.map(Number).filter(Boolean);
            } else if (typeof body.reference_hotels === 'string') {
                try {
                    hotelIds = JSON.parse(body.reference_hotels).map(Number).filter(Boolean);
                } catch (e) {
                    hotelIds = body.reference_hotels.split(',').map(s => Number(s.trim())).filter(Boolean);
                }
            }
        }
        if (hotelIds.length > 0) {
            await linkPackageToHotels(package.insertId, hotelIds);
        }

        return res.status(200).json({ status: true, msg: 'Package has been created successfully.', videos: videoAssets, image: imageAssets })
    } catch (error) {
        next(error)
    }
})

const getAllPackages = asyncHandler(async (req, res, next) => {
    try {
        const packages = await getAllPackageModel();
        return res.status(200).json({ status: true, msg: 'Display all packages.', packages: packages })
    } catch (error) {
        next(error)
    }
})

const getParticularPackage = asyncHandler(async (req, res, next) => {
    try {
        const packageId = req.query?.id && urlDecode(req?.query?.id);
        if (!packageId) {
            return res.status(400).json({ status: false, msg: 'No package id found!' })
        }
        const packageData = await getParticularPackageModel({ "packages_master.id": packageId });
        const package = packageData.length > 0 ? packageData[0] : null;
        if (!package) {
            return res.status(400).json({ status: false, msg: 'No package found!' })
        }
        const rawItineraries = await getAllPackageItinerariesModel({ package_id: package?.id });
        package.itineraries = (rawItineraries || []).map((it, idx) => ({
            ...it,
            day_number: Number(it?.day_number || it?.dayNumber) || (idx + 1),
            dayNumber: Number(it?.day_number || it?.dayNumber) || (idx + 1),
            title: decodeTextField(it?.title),
            details: decodeTextField(it?.details),
        }));
        package.description = decodeTextField(package?.description);
        package.assets = await getAllPackageAssetsModel({ package_id: package?.id });
        package.policies = await getAllPackagePoliciesModel({ package_id: package?.id });
        package.reference_hotels = await getPackageReferenceHotelsModel(package?.id);
        package.hotel_ids = (package.reference_hotels || []).map(h => h.id);
        return res.status(200).json({ status: true, msg: 'Get Particular package.', package: package })
    } catch (error) {
        next(error)
    }
})

const editPackage = asyncHandler(async (req, res, next) => {
    try {
        const body = req.body;
        const packageId = urlDecode(body?.package_id);
        if (!packageId) {
            const error = new Error('Package is not found. Please edit valid package.');
            res.status(401);
            return next(error);
        }

        const generatedSlug = body?.slug
            ? slugify(body.slug, { replacement: '-', remove: undefined, lower: true, strict: false, locale: 'vi', trim: true })
            : (slugify(body?.name || '', { replacement: '-', remove: undefined, lower: true, strict: false, locale: 'vi', trim: true }) || Date.now().toString());

        // Check if slug or title already exists for another package
        const existingPackage = await checkDuplicateSlugModel(generatedSlug, packageId, body?.name);
        if (existingPackage) {
            if (req.files) {
                if (req.files['images[]']) req.files['images[]'].forEach(file => deleteFile(file.path));
                if (req.files['videos[]']) req.files['videos[]'].forEach(file => deleteFile(file.path));
            }
            return res.status(200).json({
                status: false,
                isDuplicateSlug: true,
                msg: `A package with this title or slug already exists ("${existingPackage.title}"). Please choose a unique package title.`
            });
        }

        const normalizePlatform = (val) => {
            const cleaned = String(val || '').trim().toLowerCase();
            return ['both', 'deltasafari', 'sundarban'].includes(cleaned) ? cleaned : 'both';
        };
        const toArray = (val) => {
            if (val === undefined || val === null || val === '') return [];
            return Array.isArray(val) ? val : [val];
        };
        const rawInclusions = toArray(body?.inclusions ?? body?.['inclusions[]']);
        const rawExclusions = toArray(body?.exclusions ?? body?.['exclusions[]']);
        const rawDays = toArray(body?.days ?? body?.['days[]']);
        const rawPolicies = toArray(body?.policies ?? body?.['policies[]']);
        const rawDelAssets = toArray(body?.delAssets ?? body?.['delAssets[]']);
        const parsedCategory = body?.category ? Number(body.category) : 1;
        const resolvedPkgType = body?.pkg_type
            ? Number(body.pkg_type)
            : (parsedCategory === 3 ? 2 : 1);

        const payload = {
            title: body?.name,
            description: body?.description,
            sort_order: Number(body?.sort_order) || 1,
            meta_title: body?.meta_title,
            meta_description: body?.meta_description,
            tags: Array.isArray(body?.tags) ? body.tags.join(',') : body?.tags,
            slug: generatedSlug,
            to_destination: body?.to_destination,
            from_destination: body?.from_destination,
            city: body?.city && !isNaN(Number(body.city)) && Number(body.city) > 0 ? Number(body.city) : null,
            duration_days: Number(body?.duration_days) || 1,
            duration_nights: Number(body?.duration_nights) || 0,
            base_price: Number(body?.base_price) || 0,
            discount: Number(body?.discount) || 0,
            discount_type: body?.discount_type || 'percentage',
            actual_price: Number(body?.actual_price) || Number(body?.base_price) || 0,
            agent_discount: Number(body?.agent_discount) || 0,
            agent_actual_price: Number(body?.agent_actual_price) || Number(body?.actual_price) || Number(body?.base_price) || 0,
            user_commission: body?.user_commission !== undefined ? Number(body.user_commission) : 500.00,
            package_type: parsedCategory,
            pkg_type: resolvedPkgType,
            platform: normalizePlatform(body?.platform),
            inclusions: JSON.stringify(rawInclusions),
            exclusions: JSON.stringify(rawExclusions)
        };
        const package = await setPackageModel(payload, { id: packageId });
        if (!package) {
            const error = new Error('Package is not updated. Please add required fields');
            res.status(401);
            return next(error);
        }

        const deleteItineraries = await deleteItinerariesModel({ package_id: packageId });
        if (deleteItineraries && rawDays.length > 0) {
            await Promise.all(rawDays.map(async (dayData, idx) => {
                const day = typeof dayData === 'string' ? JSON.parse(dayData) : dayData;
                const dayNumber = Number(day?.dayNumber || day?.day_number) || (idx + 1);
                const itineraries = {
                    package_id: packageId,
                    day_number: dayNumber,
                    title: decodeTextField(day?.title),
                    roadmap: typeof day?.roadmap === 'string' ? day.roadmap : JSON.stringify(Array.isArray(day?.roadmap) ? day.roadmap : []),
                    details: decodeTextField(day?.details)
                };
                return await createPackageItinerariesModel(itineraries);
            }));
        }

        const deletePolicies = await deletePoliciesModel({ package_id: packageId });
        if (deletePolicies && rawPolicies.length > 0) {
            await Promise.all(rawPolicies.map(async (policyData) => {
                const policy = typeof policyData === 'string' ? JSON.parse(policyData) : policyData;
                const policies = {
                    package_id: packageId,
                    title: policy?.title,
                    bullets: JSON.stringify(policy?.bullets || [])
                };
                return await createPackagePoliciesModel(policies);
            }));
        }

        if (rawDelAssets.length > 0) {
            await Promise.all(rawDelAssets.map(async (delAsset) => {
                const delAssets = typeof delAsset === 'string' ? JSON.parse(delAsset) : delAsset;
                if (delAssets?.path) deleteFile(delAssets.path);
                if (delAssets?.id) await deleteAssets({ id: delAssets.id });
            }));
        }

        const uploadedImages = req.files?.['images[]'] || [];
        const uploadedVideos = req.files?.['videos[]'] || [];
        if (uploadedImages.length > 0) {
            await Promise.all(uploadedImages.map(async (imageFile) => {
                return await createPackageAssetsModel({
                    path: String(imageFile.path || '').replace(/\\/g, '/'),
                    package_id: packageId,
                    type: 1,
                    status: 1
                });
            }));
        }
        if (uploadedVideos.length > 0) {
            await Promise.all(uploadedVideos.map(async (videoFile) => {
                return await createPackageAssetsModel({
                    path: String(videoFile.path || '').replace(/\\/g, '/'),
                    package_id: packageId,
                    type: 2,
                    status: 1
                });
            }));
        }

        // Update linked reference hotels
        if (body?.hotel_ids !== undefined || body?.reference_hotels !== undefined) {
            let hotelIds = [];
            const rawHotelData = body?.hotel_ids !== undefined ? body.hotel_ids : body.reference_hotels;
            if (Array.isArray(rawHotelData)) {
                hotelIds = rawHotelData.map(Number).filter(Boolean);
            } else if (typeof rawHotelData === 'string') {
                try {
                    hotelIds = JSON.parse(rawHotelData).map(Number).filter(Boolean);
                } catch (e) {
                    hotelIds = rawHotelData.split(',').map(s => Number(s.trim())).filter(Boolean);
                }
            }
            await linkPackageToHotels(packageId, hotelIds);
        }

        return res.status(200).json({ status: true, msg: 'Package has been updated successfully.' })
    } catch (error) {
        next(error)
    }
})

const deletePackage = asyncHandler(async (req, res) => {
    try {
        const packageId = req?.query?.id ? urlDecode(req?.query?.id) : ''
        if (!packageId) {
            return res.status(400).json({ status: false, msg: 'Please select a valid package id.' })
        }
        const packageAssetsData = await getAllPackageAssetsModel({ package_id: packageId });;
        if (packageAssetsData.length > 0) {
            Promise.all(packageAssetsData.map(async (asset) => {
                if (asset.path) {
                    await deleteFile(asset.path);
                }
                return deleteAssets({ id: asset?.id });
            }));
        }
        await deletePackageModel({ id: packageId });
        await deleteItinerariesModel({ package_id: packageId });
        await deletePoliciesModel({ package_id: packageId });
        await linkPackageToHotels(packageId, []);
        return res.status(200).json({ status: true, msg: 'Package deleted successfully.' })
    } catch (error) {
        console.log(error);
        
        return res.status(500).json({ status: false, msg: 'Something went wrong! Please try again later.' })
    }
})


const getAllBookings = asyncHandler(async (req, res, next) => {
    try {
        const bookings = await getAllBookingsModel();
        return res.status(200).json({ status: true, msg: 'All bookings..', bookings: bookings })
    } catch (error) {
        next(error)
    }
})

const duplicatePackage = asyncHandler(async (req, res, next) => {
    try {
        let packageId = req?.body?.id || req?.query?.id || req?.body?.package_id || req?.query?.package_id;
        if (!packageId) {
            return res.status(400).json({ status: false, msg: 'Please provide a valid package ID to duplicate.' });
        }

        if (isNaN(packageId)) {
            try {
                const decoded = urlDecode(packageId);
                if (decoded) packageId = decoded;
            } catch (e) {
                // Keep original packageId if decoding fails
            }
        }

        // Fetch original package row
        const rawPackageData = await getRawPackageByIdModel(packageId);
        if (!rawPackageData || rawPackageData.length === 0) {
            return res.status(404).json({ status: false, msg: 'Original package not found!' });
        }

        const originalPackage = rawPackageData[0];

        // Omit id and timestamp fields from payload
        const { id, created_at, updated_at, created_on, updated_on, ...packagePayload } = originalPackage;

        const newTitle = req?.body?.title || `${packagePayload.title || 'Package'} (Copy)`;
        const generatedSlug = slugify(newTitle, { replacement: '-', remove: undefined, lower: true, strict: false, locale: 'vi', trim: true }) || Date.now().toString();

        const existingPackage = await checkDuplicateSlugModel(generatedSlug, null, newTitle);
        if (existingPackage) {
            return res.status(200).json({
                status: false,
                isDuplicateSlug: true,
                msg: `A package with the name or slug "${newTitle}" already exists. Please choose a unique title when duplicating.`
            });
        }

        packagePayload.title = newTitle;
        packagePayload.slug = generatedSlug;
        packagePayload.description = decodeTextField(packagePayload.description);
        if (packagePayload.inclusions && typeof packagePayload.inclusions !== 'string') {
            packagePayload.inclusions = JSON.stringify(packagePayload.inclusions);
        }
        if (packagePayload.exclusions && typeof packagePayload.exclusions !== 'string') {
            packagePayload.exclusions = JSON.stringify(packagePayload.exclusions);
        }

        // Insert duplicated package
        const newPackage = await createPackageModel(packagePayload);
        const newPackageId = newPackage?.insertId;

        if (!newPackageId) {
            return res.status(500).json({ status: false, msg: 'Failed to create duplicate package.' });
        }

        // Duplicate itineraries (decode LONGBLOB Buffer JSON back to UTF-8 string so MySQL never stores "[object Object]")
        const itineraries = await getAllPackageItinerariesModel({ package_id: packageId });
        if (itineraries && itineraries.length > 0) {
            await Promise.all(itineraries.map(async (item) => {
                const { id, created_at, updated_at, created_on, updated_on, package_id, ...itinData } = item;
                itinData.package_id = newPackageId;
                itinData.title = decodeTextField(itinData.title);
                itinData.details = decodeTextField(itinData.details);
                if (itinData.roadmap && typeof itinData.roadmap !== 'string') {
                    itinData.roadmap = JSON.stringify(itinData.roadmap);
                }
                return await createPackageItinerariesModel(itinData);
            }));
        }

        // Duplicate policies
        const policies = await getAllPackagePoliciesModel({ package_id: packageId });
        if (policies && policies.length > 0) {
            await Promise.all(policies.map(async (item) => {
                const { id, created_at, updated_at, created_on, updated_on, package_id, ...polData } = item;
                polData.package_id = newPackageId;
                polData.title = decodeTextField(polData.title);
                if (polData.bullets && typeof polData.bullets !== 'string') {
                    polData.bullets = JSON.stringify(polData.bullets);
                }
                return await createPackagePoliciesModel(polData);
            }));
        }

        // Duplicate reference hotels
        const refHotels = await getPackageReferenceHotelsModel(packageId);
        if (refHotels && refHotels.length > 0) {
            await linkPackageToHotels(newPackageId, refHotels.map(h => h.id));
        }

        // Duplicate assets
        const assets = await getAllPackageAssetsModel({ package_id: packageId });
        if (assets && assets.length > 0) {
            await Promise.all(assets.map(async (item) => {
                const { id, created_at, updated_at, created_on, updated_on, package_id, ...assetData } = item;
                assetData.package_id = newPackageId;

                if (assetData.path) {
                    try {
                        if (fs.existsSync(assetData.path)) {
                            const ext = path.extname(assetData.path);
                            const dir = path.dirname(assetData.path);
                            const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
                            const newFileName = `${uniqueSuffix}${ext}`;
                            const newFilePath = path.join(dir, newFileName);

                            await fs.promises.copyFile(assetData.path, newFilePath);
                            assetData.path = newFilePath;
                        }
                    } catch (fileErr) {
                        console.error('Error copying asset file during package duplication:', fileErr);
                    }
                }

                return await createPackageAssetsModel(assetData);
            }));
        }

        return res.status(200).json({
            status: true,
            msg: 'Package duplicated successfully.',
            newPackageId: newPackageId,
            newPackageTitle: newTitle
        });
    } catch (error) {
        next(error);
    }
});

const fallbackDefaultPolicies = [
    {
        id: 1,
        title: "Booking and Payments",
        bullets: [
            "All bookings must be made with complete and accurate guest details.",
            "A minimum deposit of 30% to 50% is required to confirm your reservation.",
            "The remaining balance must be settled before departure or upon arrival as specified in the confirmation.",
            "Bookings are subject to availability and are confirmed only upon receipt of payment confirmation."
        ]
    },
    {
        id: 2,
        title: "Child Policy",
        bullets: [
            "Children between 0 to 3 years of age will be accommodated free of cost (without extra bed/seat).",
            "Children aged above 3 years up to 7 years will be charged 50% of the total package cost.",
            "Children aged above 7 years will be considered as adults and charged the full package rate.",
            "Valid age proof (e.g. Aadhaar, Birth Certificate) may be requested during check-in for verification."
        ]
    },
    {
        id: 3,
        title: "Cancellation and Refund Policy",
        bullets: [
            "Cancellations made 7 days or more before the travel date are eligible for partial refund or date rescheduling.",
            "Cancellations made within 4 days of the departure date are strictly non-refundable.",
            "In case of medical emergencies or natural calamities, rescheduling options or partial credit notes may be offered upon valid documentation."
        ]
    },
    {
        id: 4,
        title: "Changes and Rescheduling",
        bullets: [
            "Date change or rescheduling requests must be submitted in writing at least 7 days prior to travel.",
            "Rescheduling is subject to slot availability and seasonal tariff adjustments."
        ]
    },
    {
        id: 5,
        title: "Important Travel Guidelines",
        bullets: [
            "All guests must carry a valid government-issued photo ID card (Aadhaar, Passport, Voter ID, or Driving License).",
            "Please follow local eco-tourism guidelines and forest department regulations at all wildlife sanctuaries.",
            "Itinerary timings and boat / safari routes are subject to weather, tidal conditions, and authority permissions."
        ]
    }
];

const getDefaultPolicies = asyncHandler(async (req, res, next) => {
    try {
        let policies = await getDefaultPoliciesModel();
        if (!policies || !Array.isArray(policies) || policies.length === 0) {
            policies = fallbackDefaultPolicies;
        }
        return res.status(200).json({
            status: true,
            msg: 'Default package policies retrieved.',
            policies: policies
        });
    } catch (error) {
        next(error);
    }
});

const saveDefaultPolicies = asyncHandler(async (req, res, next) => {
    try {
        const body = req.body;
        let policies = body?.policies;
        if (typeof policies === 'string') {
            try {
                policies = JSON.parse(policies);
            } catch (e) {}
        }
        if (!Array.isArray(policies) || policies.length === 0) {
            return res.status(400).json({
                status: false,
                msg: 'Please provide valid policies array.'
            });
        }
        // Normalize policies with IDs and clean bullets
        const normalized = policies.map((p, idx) => ({
            id: p.id || Date.now() + idx,
            title: p.title || `Policy Section ${idx + 1}`,
            bullets: Array.isArray(p.bullets) ? p.bullets.filter(b => typeof b === 'string' ? b.trim().length > 0 : Boolean(b)) : []
        })).filter(p => p.title.trim().length > 0);

        await setDefaultPoliciesModel(normalized);

        return res.status(200).json({
            status: true,
            msg: 'Default Terms & Conditions saved successfully! This default will be available for all new and existing packages.',
            policies: normalized
        });
    } catch (error) {
        next(error);
    }
});

module.exports = {
    getAllPackageType,
    createPackage,
    getAllPackages,
    getParticularPackage,
    editPackage,
    deletePackage,
    getAllBookings,
    duplicatePackage,
    getDefaultPolicies,
    saveDefaultPolicies
}