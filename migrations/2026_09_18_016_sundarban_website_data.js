const connection = require('../Connection');

const runMigration = async () => {
    console.log("Starting Sundarban Website Data Migration...");

    const execute = (sql, params = []) => {
        return new Promise((resolve, reject) => {
            connection.query(sql, params, (err, result) => {
                if (err) return reject(err);
                resolve(result);
            });
        });
    };

    try {
        // 1. Create sundarban_gallery table
        await execute(`
            CREATE TABLE IF NOT EXISTS \`sundarban_gallery\` (
                \`id\` INT AUTO_INCREMENT PRIMARY KEY,
                \`title\` VARCHAR(255) NOT NULL,
                \`caption\` TEXT NULL,
                \`category\` VARCHAR(100) DEFAULT 'Wildlife',
                \`image_url\` VARCHAR(500) NOT NULL,
                \`sort_order\` INT DEFAULT 0,
                \`is_active\` TINYINT(1) DEFAULT 1,
                \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
                \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
        console.log("✓ sundarban_gallery table verified/created.");

        // 2. Create sundarban_faqs table
        await execute(`
            CREATE TABLE IF NOT EXISTS \`sundarban_faqs\` (
                \`id\` INT AUTO_INCREMENT PRIMARY KEY,
                \`question\` TEXT NOT NULL,
                \`answer\` TEXT NOT NULL,
                \`category\` VARCHAR(100) DEFAULT 'General',
                \`sort_order\` INT DEFAULT 0,
                \`is_active\` TINYINT(1) DEFAULT 1,
                \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
                \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
        console.log("✓ sundarban_faqs table verified/created.");

        // 3. Create sundarban_reviews table
        await execute(`
            CREATE TABLE IF NOT EXISTS \`sundarban_reviews\` (
                \`id\` INT AUTO_INCREMENT PRIMARY KEY,
                \`author_name\` VARCHAR(150) NOT NULL,
                \`author_role\` VARCHAR(150) DEFAULT 'Google Reviewer',
                \`author_image\` VARCHAR(500) NULL,
                \`rating\` INT DEFAULT 5,
                \`review_date\` VARCHAR(100) NULL,
                \`title\` VARCHAR(255) NULL,
                \`review_text\` TEXT NOT NULL,
                \`google_review_url\` VARCHAR(1000) NULL,
                \`is_featured\` TINYINT(1) DEFAULT 1,
                \`is_active\` TINYINT(1) DEFAULT 1,
                \`sort_order\` INT DEFAULT 0,
                \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
                \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
        console.log("✓ sundarban_reviews table verified/created.");

        // 4. Create sundarban_page_seo table
        await execute(`
            CREATE TABLE IF NOT EXISTS \`sundarban_page_seo\` (
                \`id\` INT AUTO_INCREMENT PRIMARY KEY,
                \`page_key\` VARCHAR(100) NOT NULL UNIQUE,
                \`page_name\` VARCHAR(150) NOT NULL,
                \`page_url\` VARCHAR(255) NOT NULL,
                \`meta_title\` VARCHAR(255) NULL,
                \`meta_description\` TEXT NULL,
                \`meta_keywords\` TEXT NULL,
                \`og_title\` VARCHAR(255) NULL,
                \`og_description\` TEXT NULL,
                \`og_image\` VARCHAR(500) NULL,
                \`canonical_url\` VARCHAR(500) NULL,
                \`robots\` VARCHAR(100) DEFAULT 'index, follow',
                \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
                \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
        console.log("✓ sundarban_page_seo table verified/created.");

        // 5. Add any missing columns to sundarban_settings
        const extraColumns = [
            { name: 'guide_data', type: 'LONGTEXT NULL' },
            { name: 'about_mission', type: 'TEXT NULL' },
            { name: 'about_vision', type: 'TEXT NULL' },
            { name: 'about_pillars', type: 'LONGTEXT NULL' },
            { name: 'kolkata_office_address', type: 'TEXT NULL' },
            { name: 'godkhali_office_address', type: 'TEXT NULL' },
            { name: 'support_hours', type: "VARCHAR(150) DEFAULT '24/7 Available (7 Days a Week)'" },
            { name: 'emergency_contact', type: 'VARCHAR(100) NULL' },
            { name: 'map_embed_url', type: 'TEXT NULL' }
        ];

        const existingCols = await execute(`DESCRIBE sundarban_settings`);
        const colNames = existingCols.map(c => c.Field);

        for (const col of extraColumns) {
            if (!colNames.includes(col.name)) {
                await execute(`ALTER TABLE sundarban_settings ADD COLUMN \`${col.name}\` ${col.type}`);
                console.log(`✓ Added column '${col.name}' to sundarban_settings.`);
            }
        }

        // 6. Seed sundarban_page_seo if empty
        const seoCount = await execute(`SELECT COUNT(*) as count FROM sundarban_page_seo`);
        if (seoCount[0].count === 0) {
            console.log("Seeding default sundarban_page_seo entries...");
            const defaultPages = [
                {
                    page_key: 'home',
                    page_name: 'Home Page',
                    page_url: '/',
                    meta_title: 'Sundarban Delta Safari | Official Sundarban Eco Tour & Boat Safari',
                    meta_description: 'Book official Sundarban tour packages with Delta Safari. 1N/2D, 2N/3D, 3N/4D safari packages with Kolkata pickup, luxury boats, watchtowers, village walks, and tiger tracking.',
                    meta_keywords: 'sundarban safari, sundarban package booking, godkhali boat cruise, royal bengal tiger tour, sundarban customized tour',
                    og_title: 'Sundarban Delta Safari | Untamed Mangrove Expeditions',
                    og_description: 'Witness the Majesty of Royal Bengal Tigers in Untamed Mangroves. Exclusive luxury houseboat cruises and verified naturalists.',
                    canonical_url: 'https://sundarbandeltasafari.com/'
                },
                {
                    page_key: 'packages',
                    page_name: 'All Tour Packages',
                    page_url: '/packages',
                    meta_title: 'Sundarban Tour Packages | 1 Night 2 Days, 2 Nights 3 Days Safari Deals',
                    meta_description: 'Browse all-inclusive Sundarban safari tour packages. Daily departures from Kolkata and Godkhali with meals, boat cruise, forest permits, and resort stays.',
                    meta_keywords: 'sundarban tour packages, 1 night 2 days sundarban, 2 nights 3 days sundarban tour, godkhali boat safari',
                    og_title: 'Sundarban Tour Packages 2026 | Delta Safari',
                    og_description: 'All-inclusive packages covering Sajnekhali, Sudhanyakhali, Dobanki canopy walk, and local village experiences.',
                    canonical_url: 'https://sundarbandeltasafari.com/packages'
                },
                {
                    page_key: 'guide',
                    page_name: 'Safari & Travel Guide',
                    page_url: '/guide',
                    meta_title: 'Sundarban Travel Guide | Watchtowers, Safari Rules & Wildlife Calendar',
                    meta_description: 'Everything you need to know about visiting the Sundarbans: Sajnekhali, Sudhanyakhali, Dobanki watchtowers, best time for tiger sighting, and travel tips.',
                    meta_keywords: 'sundarban travel guide, how to reach sundarban, godkhali ferry ghat, best time to visit sundarbans, tiger sighting rules',
                    og_title: 'Complete Sundarban Safari & Travel Guide',
                    og_description: 'Essential travel advice on high tides, watchtowers, tiger spotting seasons, and reaching Godkhali from Kolkata.',
                    canonical_url: 'https://sundarbandeltasafari.com/guide'
                },
                {
                    page_key: 'gallery',
                    page_name: 'Photo & Video Gallery',
                    page_url: '/gallery',
                    meta_title: 'Sundarban Safari Photo & Video Gallery | Sundarban Delta Safari',
                    meta_description: 'Stunning captures of Royal Bengal Tigers, saltwater crocodiles, kingfishers, luxury safari boats, and mangrove sunsets.',
                    meta_keywords: 'sundarban photos, royal bengal tiger photos, sundarban wildlife photography, mangrove images',
                    og_title: 'Sundarban Wildlife & River Gallery',
                    og_description: 'Explore candid moments captured by our naturalists deep inside the mangrove waterways and watchtowers.',
                    canonical_url: 'https://sundarbandeltasafari.com/gallery'
                },
                {
                    page_key: 'about',
                    page_name: 'About Us',
                    page_url: '/about',
                    meta_title: 'About Us | Sundarban Delta Safari - Pioneers in Mangrove Ecotourism',
                    meta_description: 'Learn about Sundarban Delta Safari, our mission for mangrove conservation, seasoned naturalists, and certified green fleet operating in the UNESCO World Heritage site.',
                    meta_keywords: 'about sundarban delta safari, delta safari eco tourism, sunderban tour operator, licensed sundarban guide',
                    og_title: 'About Sundarban Delta Safari | Ecotourism Specialists',
                    og_description: 'Preserving Sundarbans while delivering unforgettable wilderness expeditions with safety, comfort, and authenticity.',
                    canonical_url: 'https://sundarbandeltasafari.com/about'
                },
                {
                    page_key: 'faq',
                    page_name: 'Sundarban FAQs',
                    page_url: '/faq',
                    meta_title: 'Sundarban Safari FAQ | Permits, Safety, Food, Best Seasons',
                    meta_description: 'Got questions about your Sundarban trip? Find answers on safety, permits, child friendliness, mobile network, and tiger sighting probabilities.',
                    meta_keywords: 'sundarban faq, is sundarban safe for kids, sundarban permit documents, food in sundarban tour',
                    og_title: 'Sundarban Safari Frequently Asked Questions',
                    og_description: 'Quick answers about tiger spotting chances, boat safety, forest permits, meals & cancellation policies.',
                    canonical_url: 'https://sundarbandeltasafari.com/faq'
                },
                {
                    page_key: 'contact',
                    page_name: 'Contact Us',
                    page_url: '/contact',
                    meta_title: 'Contact Us | Sundarban Delta Safari - Kolkata & Godkhali Offices',
                    meta_description: 'Get in touch with our Sundarban tour desk in Kolkata and Godkhali. Reach us via phone, WhatsApp, or instant contact inquiry.',
                    meta_keywords: 'sundarban booking phone number, sundarban contact desk, delta safari kolkata office',
                    og_title: 'Contact Safari Booking Desk | Sundarban Delta Safari',
                    og_description: 'Inquiries about customized boat charters, family trips, or private tiger safaris — available 7 days a week.',
                    canonical_url: 'https://sundarbandeltasafari.com/contact'
                },
                {
                    page_key: 'custom_tour',
                    page_name: 'Customized Tour Booking',
                    page_url: '/custom-tour',
                    meta_title: 'Plan Your Custom Sundarban Tour | Tailored Houseboats & Group Safaris',
                    meta_description: 'Customize your dream Sundarban expedition. Choose your dates, boat category, meal preferences, and pickup locations across West Bengal.',
                    meta_keywords: 'custom sundarban tour, private houseboat booking sundarban, corporate sundarban tour, customized mangrove safari',
                    og_title: 'Customize Your Sundarban Wildlife Trip',
                    og_description: 'Design a personalized itinerary with private launch vessels, expert naturalists, and authentic dining.',
                    canonical_url: 'https://sundarbandeltasafari.com/custom-tour'
                }
            ];

            for (const page of defaultPages) {
                await execute(`INSERT INTO sundarban_page_seo SET ?`, [page]);
            }
            console.log("✓ Seeded default sundarban_page_seo entries.");
        }

        // 7. Seed sundarban_gallery if empty
        const galleryCount = await execute(`SELECT COUNT(*) as count FROM sundarban_gallery`);
        if (galleryCount[0].count === 0) {
            console.log("Seeding default sundarban_gallery entries...");
            const defaultGallery = [
                {
                    title: 'Wild Boar Foraging',
                    caption: 'Indigenous wild boars foraging along muddy creek banks during low tide.',
                    category: 'Wildlife',
                    image_url: '/images/gallery_item_small10_360X240.jpg',
                    sort_order: 1
                },
                {
                    title: 'Traditional Riverboat Cruise',
                    caption: 'Navigating tranquil river bends and mangrove tributaries.',
                    category: 'Boats & Houseboats',
                    image_url: '/images/gallery_item_small11_360X240.jpg',
                    sort_order: 2
                },
                {
                    title: 'Asian Water Monitor Lizard',
                    caption: 'Giant monitor lizards sunning on fallen mangrove logs.',
                    category: 'Wildlife',
                    image_url: '/images/gallery_item_small12_360X240.jpg',
                    sort_order: 3
                },
                {
                    title: 'Sajnekhali Watchtower Vantage',
                    caption: 'Observation platforms overlooking sweet-water ponds deep in the buffer zone.',
                    category: 'Watchtowers & Villages',
                    image_url: '/images/gallery_item_small13_360X240.jpg',
                    sort_order: 4
                },
                {
                    title: 'Wildlife Safari Encounter',
                    caption: 'Intimate boat safaris guided by certified naturalists and local forest experts.',
                    category: 'Wildlife',
                    image_url: '/images/gallery_item_small14_360X240.jpg',
                    sort_order: 5
                },
                {
                    title: 'Pristine Mangrove Waterways',
                    caption: 'Endless tidal channels stretching towards the Bay of Bengal.',
                    category: 'River & Mangroves',
                    image_url: '/images/gallery_item_small15_360X240.jpg',
                    sort_order: 6
                },
                {
                    title: 'Royal Bengal Tiger in Mangroves',
                    caption: 'The elusive apex predator patrolling the edge of the mangrove forest.',
                    category: 'Wildlife',
                    image_url: '/images/banner_sundarban_tiger.jpg',
                    sort_order: 7
                },
                {
                    title: 'Sunset over Matla River',
                    caption: 'Golden hues reflecting across the wide expanse of estuarine waterways.',
                    category: 'Sunsets & Landscapes',
                    image_url: '/images/banner_sundarban_boat.jpg',
                    sort_order: 8
                }
            ];

            for (const item of defaultGallery) {
                await execute(`INSERT INTO sundarban_gallery SET ?`, [item]);
            }
            console.log("✓ Seeded default sundarban_gallery entries.");
        }

        // 8. Seed sundarban_faqs if empty
        const faqsCount = await execute(`SELECT COUNT(*) as count FROM sundarban_faqs`);
        if (faqsCount[0].count === 0) {
            console.log("Seeding default sundarban_faqs entries...");
            const defaultFaqs = [
                {
                    question: 'What are the chances of seeing a Royal Bengal Tiger?',
                    answer: 'Sundarban is home to over 100 Royal Bengal Tigers. Since tigers in Sundarbans frequently swim across rivers and drink from sweet-water ponds near watchtowers (Sudhanyakhali, Dobanki, Sajnekhali), sightings are completely wild and natural. Winter months (October to March) offer the highest probability during low tides when tigers sunbathe on open riverbanks.',
                    category: 'Safari & Wildlife',
                    sort_order: 1
                },
                {
                    question: 'Are there toilet facilities onboard the safari boats?',
                    answer: 'Yes. All our deluxe safari boats have separate, western-style, hygienically sanitized toilets equipped with running water, handwash, and sanitizers.',
                    category: 'Boats & Accommodation',
                    sort_order: 2
                },
                {
                    question: 'Is mobile network available in the Sundarbans?',
                    answer: 'Airtel and Jio have good coverage near Godkhali, Gosaba, and Sajnekhali. As your boat enters deeper reserve forest channels and core watchtowers, signals may become intermittent, allowing you to unplug and enjoy pure wilderness.',
                    category: 'General',
                    sort_order: 3
                },
                {
                    question: 'What documents are required for the forest permit?',
                    answer: 'Indian nationals must carry any original Government photo ID (Aadhaar Card, Voter ID, Driving License, or Passport). Foreign nationals must carry their original Passport with valid Indian Visa.',
                    category: 'Permits & Timing',
                    sort_order: 4
                },
                {
                    question: 'Is Sundarban safari safe for elderly people and children?',
                    answer: 'Yes, absolutely. Our safari boats are sturdy, dual-engine vessels with stable flat-bottom designs, high safety railings, and certified life jackets for adults and children. There is minimal walking required, and all watchtowers are connected by fenced wooden or paved pathways.',
                    category: 'Food & Safety',
                    sort_order: 5
                },
                {
                    question: 'What type of food is served during the tour?',
                    answer: 'We serve fresh, hygienically prepared traditional Bengali meals cooked on-board the safari boat. This includes morning tea, breakfast (luchi, alur dum/puri sabzi), lavish lunch with local freshwater fish curry, evening tea with hot snacks, and delicious dinner with chicken/paneer.',
                    category: 'Food & Safety',
                    sort_order: 6
                },
                {
                    question: 'What is your booking and cancellation policy?',
                    answer: 'You can book your tour with a partial advance payment. Full refund is provided if cancellation is made at least 7 days before the scheduled travel date. For cancellations made within 3-6 days, 50% refund is processed.',
                    category: 'Bookings & Cancellation',
                    sort_order: 7
                }
            ];

            for (const item of defaultFaqs) {
                await execute(`INSERT INTO sundarban_faqs SET ?`, [item]);
            }
            console.log("✓ Seeded default sundarban_faqs entries.");
        }

        // 9. Seed sundarban_reviews if empty
        const reviewsCount = await execute(`SELECT COUNT(*) as count FROM sundarban_reviews`);
        if (reviewsCount[0].count === 0) {
            console.log("Seeding default sundarban_reviews entries...");
            const defaultReviews = [
                {
                    author_name: 'Nil Sarkar',
                    author_role: 'Google Reviewer',
                    author_image: '/images/nil-sarkar.jpg',
                    rating: 5,
                    review_date: '15 Jan 2026',
                    title: 'Service Was Too Awesome',
                    review_text: 'Service was too awesome, everything part by part included which they were informed by whatsapp. Management was good. Also nasir vaya behaviour was too good',
                    google_review_url: 'https://www.google.com/search?q=Delta+Safari+Reviews',
                    is_featured: 1,
                    sort_order: 1
                },
                {
                    author_name: 'Nitish Roy',
                    author_role: 'Google Reviewer',
                    author_image: '/images/nitish-roy.jpg',
                    rating: 5,
                    review_date: '08 Feb 2026',
                    title: 'Darun Experience!',
                    review_text: 'Darun experience khub bhalo bebohar khawa dawa ta to kono kotha hobe na sob kichu time to time sobai aste paren darun poriseba nice hotel everything is very nice and stop behaviour very nice people Thank Delta Tourism ❤️',
                    google_review_url: 'https://www.google.com/search?q=Delta+Safari+Reviews',
                    is_featured: 1,
                    sort_order: 2
                },
                {
                    author_name: 'Indranil Halder',
                    author_role: 'Google Reviewer',
                    author_image: '/images/indranil-halder.jpg',
                    rating: 5,
                    review_date: '22 Mar 2026',
                    title: 'Such A Great Hospitality',
                    review_text: 'Such a great hospitality, I will give no 1 rank in case of Sundarban travel packages....I will recommend everyone to make a such trip from delta safari',
                    google_review_url: 'https://www.google.com/search?q=Delta+Safari+Reviews',
                    is_featured: 1,
                    sort_order: 3
                },
                {
                    author_name: 'Ayon Mondal',
                    author_role: 'Google Reviewer',
                    author_image: '/images/ayon-mondal.jpg',
                    rating: 5,
                    review_date: '14 Apr 2026',
                    title: 'Very Good Service 10/10',
                    review_text: 'Very good service,,, well maintained.. very polite behaviour,, we enjoyed very much , and have lots of fun and listened so much cool and horrifying stories about sundarban and tiger attacks.. and food also so so good and comfortable.. 10/10',
                    google_review_url: 'https://www.google.com/search?q=Delta+Safari+Reviews',
                    is_featured: 1,
                    sort_order: 4
                },
                {
                    author_name: 'Buddhiswar Nayek',
                    author_role: 'Google Reviewer',
                    author_image: '/images/buddhiswar-nayek.jpg',
                    rating: 5,
                    review_date: '05 May 2026',
                    title: 'Hardworking & Reliable Service',
                    review_text: 'Before starting his own travel business, he worked as an employee at Sundarban Bubai Travels. When he left to start his own venture, I initially had some doubts about whether he would be able to organize tours professionally. However, after referring several guests to him, I received excellent feedback from all of them regarding his service, planning, and hospitality.',
                    google_review_url: 'https://www.google.com/search?q=Delta+Safari+Reviews',
                    is_featured: 1,
                    sort_order: 5
                },
                {
                    author_name: 'Santanu Saha',
                    author_role: 'Google Reviewer',
                    author_image: '/images/santanu-saha.jpg',
                    rating: 5,
                    review_date: '18 Jun 2026',
                    title: 'Truly Memorable Trip!',
                    review_text: 'Our Sundarban trip with Delta Safari was truly memorable! The journey was comfortable, the resort was clean, and the food was super tasty — especially the fresh fish dishes. The boat safari was the highlight, and the team made sure we enjoyed every moment. Great hospitality and service! 👍',
                    google_review_url: 'https://www.google.com/search?q=Delta+Safari+Reviews',
                    is_featured: 1,
                    sort_order: 6
                }
            ];

            for (const item of defaultReviews) {
                await execute(`INSERT INTO sundarban_reviews SET ?`, [item]);
            }
            console.log("✓ Seeded default sundarban_reviews entries.");
        }

        // 10. Pre-seed guide_data and about data in sundarban_settings if empty
        const settingsRow = await execute(`SELECT * FROM sundarban_settings LIMIT 1`);
        if (settingsRow && settingsRow.length > 0) {
            const row = settingsRow[0];
            const updates = {};

            if (!row.kolkata_office_address) {
                updates.kolkata_office_address = 'Salt Lake Sector V & Indian Museum Pickup Hub, Kolkata, West Bengal - 700091';
            }
            if (!row.godkhali_office_address) {
                updates.godkhali_office_address = 'Godkhali Ferry Ghat, Opposite Gosaba Island, South 24 Parganas, West Bengal - 743370';
            }
            if (!row.emergency_contact) {
                updates.emergency_contact = '+91 98300 12345';
            }
            if (!row.about_mission) {
                updates.about_mission = 'To protect and celebrate the unique Sundarban mangrove ecosystem by pioneering zero-emission, safe, and ecologically sensitive expeditions that directly empower local coastal communities and forest rangers.';
            }
            if (!row.about_vision) {
                updates.about_vision = 'To be India’s premier mangrove wilderness tour operator, renowned globally for conservation ethics, authentic wildlife sightings, world-class hospitality, and sustainable luxury boat travel.';
            }

            if (!row.guide_data) {
                updates.guide_data = JSON.stringify({
                    seasons: [
                        {
                            badge: 'Peak Season',
                            badge_color: 'success',
                            title: 'October to March (Winter)',
                            description: 'Pleasant weather (15°C - 25°C), cool river breezes, and highest tiger basking sightings along muddy riverbanks during sunny low tides. Ideal for birdwatching and wildlife photography.'
                        },
                        {
                            badge: 'Shoulder Season',
                            badge_color: 'warning',
                            title: 'April to June (Summer)',
                            description: 'Warmer days, but animals frequently visit sweet-water ponds inside watchtower compounds (Sudhanyakhali, Dobanki) to drink water, providing concentrated sighting opportunities.'
                        },
                        {
                            badge: 'Green Season',
                            badge_color: 'info',
                            title: 'July to September (Monsoon)',
                            description: 'The mangroves turn lush and emerald green. The Hilsa (Ilish) fish festival takes place, making it a feast for foodies and lovers of dramatic monsoon photography.'
                        }
                    ],
                    ways_to_reach: [
                        {
                            title: 'Way-1: By Road from Kolkata',
                            icon: 'ri-car-line',
                            description: 'Distance is approx 85 km from Kolkata. Drive via Baruipur - Canning - Basanti highway to Godkhali Ferry Ghat (approx 3 to 3.5 hours).'
                        },
                        {
                            title: 'Way-2: By Local Train',
                            icon: 'ri-train-line',
                            description: 'Board local Canning suburban trains from Sealdah South Station (approx 1 hr 15 mins). From Canning Station, shared autos and cabs reach Godkhali in 45 mins.'
                        },
                        {
                            title: 'Way-3: From Kolkata Airport (CCU)',
                            icon: 'ri-flight-takeoff-line',
                            description: 'Netaji Subhash Chandra Bose Airport is approx 100 km from Godkhali. Direct AC cab or scheduled package pickup takes you straight to the boarding jetty.'
                        }
                    ],
                    watchtowers: [
                        { name: 'Sajnekhali Watchtower', highlight: 'Mangrove Interpretation Centre, Crocodile Pond & Sweet-Water Hole' },
                        { name: 'Sudhanyakhali Watchtower', highlight: 'Highest tiger sighting rate overlooking sweet-water drinking pond' },
                        { name: 'Dobanki Canopy Walk', highlight: 'Elevated 496-meter caged walkway half a kilometer into tree canopy' },
                        { name: 'Burirdabri Watchtower', highlight: 'Mud-walk cage trail bordering Bangladesh border with panoramic views' }
                    ],
                    safari_rules: [
                        'No single-use plastics allowed inside the forest reserve.',
                        'Life jackets are mandatory while navigating in tidal rivers.',
                        'Do not play loud music or make disturbing noises inside creeks.',
                        'Do not throw food or feed any wild animals from boats.',
                        'Smoking or lighting fire onboard safari vessels is strictly prohibited.',
                        'Boats cannot navigate after sunset as per Forest Department rules.'
                    ]
                });
            }

            if (Object.keys(updates).length > 0) {
                await execute(`UPDATE sundarban_settings SET ? WHERE id = ?`, [updates, row.id]);
                console.log("✓ Updated sundarban_settings with default guide, about, and contact extensions.");
            }
        }

        console.log("Migration completed successfully!");
        process.exit(0);
    } catch (err) {
        console.error("Migration error:", err);
        process.exit(1);
    }
};

runMigration();
