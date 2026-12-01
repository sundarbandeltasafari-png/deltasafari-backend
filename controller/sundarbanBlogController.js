const asyncHandler = require('express-async-handler');
const fs = require('fs');
const path = require('path');
const slugify = require('slugify');
const connection = require('../Connection');

// Promisified query helper
const queryAsync = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        connection.query(sql, params, (err, results) => {
            if (err) return reject(err);
            resolve(results);
        });
    });
};

// Ensure `h2_outline` and `platform` columns exist safely (runs once per server lifetime)
let schemaChecked = false;
const ensureBlogSchema = async () => {
    if (schemaChecked) return;
    try {
        const cols = await queryAsync(
            "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'posts' AND COLUMN_NAME IN ('h2_outline', 'platform')"
        );
        const colSet = new Set((cols || []).map((c) => c.COLUMN_NAME));
        if (!colSet.has('h2_outline')) {
            await queryAsync("ALTER TABLE `posts` ADD COLUMN `h2_outline` TEXT DEFAULT NULL");
        }
        if (!colSet.has('platform')) {
            await queryAsync("ALTER TABLE `posts` ADD COLUMN `platform` VARCHAR(50) NOT NULL DEFAULT 'deltasafari' AFTER `status`");
        }
        schemaChecked = true;
    } catch (err) {
        console.error('ensureBlogSchema warning:', err.message);
    }
};

const getTargetPlatform = (req) => {
    const raw = (req.blogPlatform || req.query?.platform || 'sundarban').toString().trim().toLowerCase();
    return raw === 'deltasafari' ? 'deltasafari' : 'sundarban';
};

// Mirror uploaded blog images into the PHP site's uploads/posts folder if it's a separate directory
const mirrorUploadedPostImage = (uploadedFile) => {
    if (!uploadedFile || !uploadedFile.path || !uploadedFile.filename) return;
    try {
        const srcFull = path.resolve(uploadedFile.path);
        const candidateDirs = [
            path.resolve(__dirname, '../../sundarban-deltasafari/uploads/posts'),
            'C:\\xampp\\htdocs\\sundarban-deltasafari\\uploads\\posts'
        ];
        for (const targetDir of candidateDirs) {
            try {
                const targetFull = path.resolve(targetDir, uploadedFile.filename);
                if (targetFull.toLowerCase() === srcFull.toLowerCase()) continue;
                if (fs.existsSync(path.dirname(targetDir))) {
                    fs.mkdirSync(targetDir, { recursive: true });
                    fs.copyFileSync(srcFull, targetFull);
                }
            } catch (copyErr) {
                // Ignore individual mirror errors so upload never fails
            }
        }
    } catch (err) {
        console.error('mirrorUploadedPostImage warning:', err.message);
    }
};

const makeSlug = (input) => {
    const cleaned = slugify(String(input || '').trim(), {
        replacement: '-',
        lower: true,
        strict: true,
        trim: true
    });
    return cleaned || `sundarban-blog-${Date.now()}`;
};

const generateUniqueSlug = async (baseText, excludeId = null) => {
    const base = makeSlug(baseText);
    let candidate = base;
    let counter = 2;
    while (true) {
        const sql = excludeId
            ? 'SELECT id FROM posts WHERE slug = ? AND id != ? LIMIT 1'
            : 'SELECT id FROM posts WHERE slug = ? LIMIT 1';
        const params = excludeId ? [candidate, excludeId] : [candidate];
        const rows = await queryAsync(sql, params);
        if (!rows || rows.length === 0) return candidate;
        candidate = `${base}-${counter}`;
        counter++;
    }
};

const formatDateTimeForMysql = (val) => {
    if (!val) return null;
    const str = String(val).trim();
    if (!str) return null;
    const d = new Date(str);
    if (isNaN(d.getTime())) return str;
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const syncPostTags = async (postId, tagsInput) => {
    if (tagsInput === undefined) return;
    let tagNames = [];
    if (Array.isArray(tagsInput)) {
        tagNames = tagsInput.map((t) => String(t).trim()).filter(Boolean);
    } else if (typeof tagsInput === 'string') {
        tagNames = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
    }

    await queryAsync('DELETE FROM post_tags WHERE post_id = ?', [postId]);

    const seen = new Set();
    for (const name of tagNames) {
        const key = name.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);

        const slug = makeSlug(name).slice(0, 50);
        const existing = await queryAsync('SELECT id FROM tags WHERE slug = ? OR name = ? LIMIT 1', [slug, name]);
        let tagId;
        if (existing && existing.length > 0) {
            tagId = existing[0].id;
        } else {
            const inserted = await queryAsync('INSERT INTO tags (name, slug) VALUES (?, ?)', [name.slice(0, 50), slug]);
            tagId = inserted.insertId;
        }
        if (tagId) {
            await queryAsync('INSERT INTO post_tags (post_id, tag_id) VALUES (?, ?)', [postId, tagId]);
        }
    }
};

/**
 * 1. List all Blogs for target platform (Admin)
 */
const getSundarbanBlogs = asyncHandler(async (req, res) => {
    try {
        await ensureBlogSchema();
        const platform = getTargetPlatform(req);
        const search = (req.query.q || '').trim();
        const statusFilter = req.query.status;
        const categoryId = req.query.category_id;

        const whereClauses = ['p.status IN (0, 1)', 'p.platform = ?'];
        const params = [platform];

        if (statusFilter === '1' || statusFilter === '0') {
            whereClauses.push('p.status = ?');
            params.push(Number(statusFilter));
        }
        if (categoryId) {
            whereClauses.push('p.category_id = ?');
            params.push(Number(categoryId));
        }
        if (search) {
            whereClauses.push('(p.title LIKE ? OR p.slug LIKE ? OR p.meta_title LIKE ? OR p.meta_description LIKE ? OR p.focus_keyword LIKE ?)');
            const like = `%${search}%`;
            params.push(like, like, like, like, like);
        }

        const sql = `
            SELECT
                p.id, p.title, p.slug, p.summary, p.featured_image,
                p.author_id, p.category_id, p.status, p.platform, p.view_count,
                p.created_at, p.updated_at, p.published_at,
                p.meta_title, p.meta_description, p.meta_keywords,
                p.focus_keyword, p.canonical_url, p.og_title,
                p.og_description, p.og_image, p.read_time, p.h2_outline,
                CHAR_LENGTH(p.content) AS content_length,
                c.name AS category_name, c.slug AS category_slug,
                u.first_name, u.last_name
            FROM posts p
            LEFT JOIN categories c ON c.id = p.category_id
            LEFT JOIN user_master u ON u.id = p.author_id
            WHERE ${whereClauses.join(' AND ')}
            ORDER BY p.id DESC
        `;

        const blogs = await queryAsync(sql, params);

        // Summary stats across all non-deleted blogs for this platform
        const statsRows = await queryAsync(`
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) AS published,
                SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) AS drafts,
                SUM(CASE WHEN meta_title IS NOT NULL AND TRIM(meta_title) != '' AND meta_description IS NOT NULL AND TRIM(meta_description) != '' THEN 1 ELSE 0 END) AS seo_complete
            FROM posts
            WHERE status IN (0, 1) AND platform = ?
        `, [platform]);

        return res.status(200).json({
            status: true,
            platform,
            blogs: blogs || [],
            stats: statsRows && statsRows[0] ? statsRows[0] : { total: 0, published: 0, drafts: 0, seo_complete: 0 }
        });
    } catch (error) {
        console.error('getSundarbanBlogs Error:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Failed to fetch blogs.' });
    }
});

/**
 * 2. List Blog Categories (Admin)
 */
const getSundarbanBlogCategories = asyncHandler(async (req, res) => {
    try {
        const categories = await queryAsync(
            'SELECT id, name, slug, status FROM categories WHERE status = 1 ORDER BY sort_order ASC, id ASC'
        );
        return res.status(200).json({ status: true, categories: categories || [] });
    } catch (error) {
        console.error('getSundarbanBlogCategories Error:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Failed to fetch categories.' });
    }
});

/**
 * 3. Get Single Sundarban Blog Detail by ID or Slug (Admin)
 */
const getSundarbanBlogById = asyncHandler(async (req, res) => {
    try {
        await ensureBlogSchema();
        const platform = getTargetPlatform(req);
        const idOrSlug = (req.params.id || '').trim();
        if (!idOrSlug) {
            return res.status(400).json({ status: false, msg: 'Blog ID is required.' });
        }

        const isNumeric = /^\d+$/.test(idOrSlug);
        const sql = `
            SELECT
                p.*,
                c.name AS category_name, c.slug AS category_slug,
                u.first_name, u.last_name
            FROM posts p
            LEFT JOIN categories c ON c.id = p.category_id
            LEFT JOIN user_master u ON u.id = p.author_id
            WHERE ${isNumeric ? 'p.id = ?' : 'p.slug = ?'} AND p.platform = ?
            LIMIT 1
        `;
        const rows = await queryAsync(sql, [isNumeric ? Number(idOrSlug) : idOrSlug, platform]);
        if (!rows || rows.length === 0) {
            return res.status(404).json({ status: false, msg: 'Blog post not found.' });
        }

        const blog = rows[0];
        const tags = await queryAsync(
            'SELECT t.id, t.name, t.slug FROM post_tags pt INNER JOIN tags t ON t.id = pt.tag_id WHERE pt.post_id = ? ORDER BY t.name ASC',
            [blog.id]
        );

        return res.status(200).json({
            status: true,
            blog: {
                ...blog,
                tags: tags || []
            }
        });
    } catch (error) {
        console.error('getSundarbanBlogById Error:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Failed to fetch blog details.' });
    }
});

/**
 * 4. Create Sundarban Blog (Admin)
 */
const createSundarbanBlog = asyncHandler(async (req, res) => {
    try {
        await ensureBlogSchema();
        const platform = getTargetPlatform(req);
        const body = req.body || {};
        const title = (body.title || '').trim();
        if (!title) {
            return res.status(400).json({ status: false, msg: 'Blog Title (H1 Heading) is required.' });
        }

        const slug = await generateUniqueSlug(body.slug && body.slug.trim() ? body.slug : title);

        // Default category if not supplied
        let categoryId = body.category_id ? Number(body.category_id) : null;
        if (!categoryId) {
            const catRows = platform === 'sundarban'
                ? await queryAsync("SELECT id FROM categories WHERE slug = 'sundarban' LIMIT 1")
                : await queryAsync("SELECT id FROM categories WHERE status = 1 ORDER BY id ASC LIMIT 1");
            categoryId = catRows && catRows.length > 0 ? catRows[0].id : 1;
        }

        const featuredFile = req.files?.featured_image?.[0] || req.file || null;
        const ogFile = req.files?.og_image?.[0] || null;
        if (featuredFile) mirrorUploadedPostImage(featuredFile);
        if (ogFile) mirrorUploadedPostImage(ogFile);

        const featuredImage = featuredFile
            ? `uploads/posts/${featuredFile.filename}`
            : (body.featured_image ? String(body.featured_image).trim() : null);

        const ogImage = ogFile
            ? `uploads/posts/${ogFile.filename}`
            : (body.og_image ? String(body.og_image).trim() : featuredImage);

        const status = body.status !== undefined && body.status !== '' ? Number(body.status) : 1;
        const metaTitle = (body.meta_title || '').trim() || title;
        const metaDescription = (body.meta_description || '').trim() || (body.summary || '').trim() || null;
        const ogTitle = (body.og_title || '').trim() || metaTitle;
        const ogDescription = (body.og_description || '').trim() || metaDescription;
        const defaultCanonical = platform === 'deltasafari'
            ? `https://deltasafari.in/blogs/${slug}`
            : `https://sundarbandeltasafari.com/blog/${slug}`;
        const canonicalUrl = (body.canonical_url || '').trim() || defaultCanonical;
        const publishedAt = formatDateTimeForMysql(body.published_at) || (status === 1 ? formatDateTimeForMysql(new Date()) : null);

        const payload = {
            title,
            slug,
            summary: (body.summary || '').trim() || null,
            content: body.content || '',
            featured_image: featuredImage,
            author_id: req.user?.id || 10,
            category_id: categoryId,
            status,
            platform,
            published_at: publishedAt,
            meta_title: metaTitle,
            meta_description: metaDescription,
            meta_keywords: (body.meta_keywords || '').trim() || null,
            focus_keyword: (body.focus_keyword || '').trim() || null,
            canonical_url: canonicalUrl,
            og_title: ogTitle,
            og_description: ogDescription,
            og_image: ogImage,
            schema_markup: (body.schema_markup || '').trim() || null,
            read_time: (body.read_time || '').trim() || '8 min read',
            h2_outline: (body.h2_outline || '').trim() || null
        };

        const result = await queryAsync('INSERT INTO posts SET ?', [payload]);
        const newId = result.insertId;

        if (body.tags !== undefined) {
            await syncPostTags(newId, body.tags);
        }

        return res.status(200).json({
            status: true,
            msg: platform === 'deltasafari' ? 'DeltaSafari blog created successfully!' : 'Sundarban blog created successfully!',
            id: newId,
            slug
        });
    } catch (error) {
        console.error('createSundarbanBlog Error:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Failed to create blog.' });
    }
});

/**
 * 5. Update Sundarban Blog (Admin)
 */
const updateSundarbanBlog = asyncHandler(async (req, res) => {
    try {
        await ensureBlogSchema();
        const platform = getTargetPlatform(req);
        const id = Number(req.params.id || req.body?.id);
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Valid Blog ID is required.' });
        }

        const existingRows = await queryAsync('SELECT * FROM posts WHERE id = ? AND platform = ? LIMIT 1', [id, platform]);
        if (!existingRows || existingRows.length === 0) {
            return res.status(404).json({ status: false, msg: 'Blog post not found.' });
        }
        const existing = existingRows[0];
        const body = req.body || {};

        const payload = {};

        if (body.title !== undefined) {
            const t = String(body.title).trim();
            if (!t) return res.status(400).json({ status: false, msg: 'Blog Title (H1 Heading) cannot be empty.' });
            payload.title = t;
        }

        if (body.slug !== undefined && String(body.slug).trim() !== '') {
            const desiredSlug = makeSlug(body.slug);
            if (desiredSlug !== existing.slug) {
                payload.slug = await generateUniqueSlug(desiredSlug, id);
            }
        }

        if (body.summary !== undefined) payload.summary = String(body.summary).trim();
        if (body.content !== undefined) payload.content = body.content;
        if (body.category_id !== undefined && body.category_id !== '') payload.category_id = Number(body.category_id);
        if (body.status !== undefined && body.status !== '') {
            payload.status = Number(body.status);
            if (payload.status === 1 && !existing.published_at && !body.published_at) {
                payload.published_at = formatDateTimeForMysql(new Date());
            }
        }
        if (body.published_at !== undefined && body.published_at !== '') {
            payload.published_at = formatDateTimeForMysql(body.published_at);
        }

        if (body.meta_title !== undefined) payload.meta_title = String(body.meta_title).trim() || null;
        if (body.meta_description !== undefined) payload.meta_description = String(body.meta_description).trim() || null;
        if (body.meta_keywords !== undefined) payload.meta_keywords = String(body.meta_keywords).trim() || null;
        if (body.focus_keyword !== undefined) payload.focus_keyword = String(body.focus_keyword).trim() || null;
        if (body.canonical_url !== undefined) payload.canonical_url = String(body.canonical_url).trim() || null;
        if (body.og_title !== undefined) payload.og_title = String(body.og_title).trim() || null;
        if (body.og_description !== undefined) payload.og_description = String(body.og_description).trim() || null;
        if (body.schema_markup !== undefined) payload.schema_markup = String(body.schema_markup).trim() || null;
        if (body.read_time !== undefined) payload.read_time = String(body.read_time).trim() || null;
        if (body.h2_outline !== undefined) payload.h2_outline = String(body.h2_outline).trim() || null;

        const featuredFile = req.files?.featured_image?.[0] || req.file || null;
        const ogFile = req.files?.og_image?.[0] || null;
        if (featuredFile) {
            mirrorUploadedPostImage(featuredFile);
            payload.featured_image = `uploads/posts/${featuredFile.filename}`;
        } else if (body.remove_featured_image === '1' || body.remove_featured_image === true) {
            payload.featured_image = null;
        } else if (body.featured_image !== undefined) {
            const cleanedFeatured = String(body.featured_image).trim();
            payload.featured_image = cleanedFeatured || null;
        }

        if (ogFile) {
            mirrorUploadedPostImage(ogFile);
            payload.og_image = `uploads/posts/${ogFile.filename}`;
        } else if (body.remove_og_image === '1' || body.remove_og_image === true) {
            payload.og_image = null;
        } else if (body.og_image !== undefined) {
            payload.og_image = String(body.og_image).trim() || null;
        }

        if (Object.keys(payload).length > 0) {
            await queryAsync('UPDATE posts SET ? WHERE id = ?', [payload, id]);
        }

        if (body.tags !== undefined) {
            await syncPostTags(id, body.tags);
        }

        return res.status(200).json({
            status: true,
            msg: 'Sundarban blog updated successfully!',
            id,
            slug: payload.slug || existing.slug
        });
    } catch (error) {
        console.error('updateSundarbanBlog Error:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Failed to update blog.' });
    }
});

/**
 * 6. Toggle Blog Status (Published / Draft)
 */
const toggleSundarbanBlogStatus = asyncHandler(async (req, res) => {
    try {
        const platform = getTargetPlatform(req);
        const id = Number(req.params.id);
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Blog ID is required.' });
        }
        const status = Number(req.body?.status);
        if (status !== 0 && status !== 1) {
            return res.status(400).json({ status: false, msg: 'Status must be 0 (Draft) or 1 (Published).' });
        }

        const sql = status === 1
            ? 'UPDATE posts SET status = 1, published_at = COALESCE(published_at, NOW()) WHERE id = ? AND platform = ?'
            : 'UPDATE posts SET status = 0 WHERE id = ? AND platform = ?';
        await queryAsync(sql, [id, platform]);

        return res.status(200).json({
            status: true,
            msg: status === 1 ? 'Blog published successfully!' : 'Blog moved to Draft!'
        });
    } catch (error) {
        console.error('toggleSundarbanBlogStatus Error:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Failed to update blog status.' });
    }
});

/**
 * 7. Delete Blog (Admin)
 */
const deleteSundarbanBlog = asyncHandler(async (req, res) => {
    try {
        const platform = getTargetPlatform(req);
        const id = Number(req.params.id);
        if (!id) {
            return res.status(400).json({ status: false, msg: 'Blog ID is required.' });
        }
        const check = await queryAsync('SELECT id FROM posts WHERE id = ? AND platform = ? LIMIT 1', [id, platform]);
        if (!check || check.length === 0) {
            return res.status(404).json({ status: false, msg: 'Blog post not found.' });
        }
        await queryAsync('DELETE FROM post_tags WHERE post_id = ?', [id]);
        await queryAsync('DELETE FROM posts WHERE id = ? AND platform = ?', [id, platform]);

        return res.status(200).json({ status: true, msg: 'Blog deleted successfully!' });
    } catch (error) {
        console.error('deleteSundarbanBlog Error:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Failed to delete blog.' });
    }
});

/**
 * 8. Upload Single Blog Image (for Featured / OG / Inline Content)
 */
const uploadSundarbanBlogImage = asyncHandler(async (req, res) => {
    try {
        const uploadedFile = req.file || req.files?.image?.[0] || req.files?.file?.[0] || null;
        if (!uploadedFile) {
            return res.status(400).json({ status: false, msg: 'No image file uploaded.' });
        }
        mirrorUploadedPostImage(uploadedFile);
        const relPath = `uploads/posts/${uploadedFile.filename}`;
        return res.status(200).json({
            status: true,
            msg: 'Blog image uploaded successfully!',
            path: relPath,
            url: relPath,
            location: `${req.protocol}://${req.get('host')}/${relPath}`,
            full_url: `${req.protocol}://${req.get('host')}/${relPath}`
        });
    } catch (error) {
        console.error('uploadSundarbanBlogImage Error:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Failed to upload blog image.' });
    }
});

/**
 * 9. List Existing Blog Post Images (Media Library)
 */
const getSundarbanBlogMedia = asyncHandler(async (req, res) => {
    try {
        const dirs = [
            path.resolve(__dirname, '../uploads/posts'),
            path.resolve(__dirname, '../../sundarban-deltasafari/uploads/posts'),
            'C:\\xampp\\htdocs\\sundarban-deltasafari\\uploads\\posts'
        ];
        const imageExts = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']);
        const seen = new Map();

        for (const dir of dirs) {
            if (!fs.existsSync(dir)) continue;
            const entries = fs.readdirSync(dir);
            for (const name of entries) {
                const ext = path.extname(name).toLowerCase();
                if (!imageExts.has(ext)) continue;
                if (seen.has(name)) continue;
                const full = path.join(dir, name);
                let stat = null;
                try { stat = fs.statSync(full); } catch {}
                if (!stat || !stat.isFile()) continue;
                seen.set(name, {
                    name,
                    path: `uploads/posts/${name}`,
                    size: stat.size,
                    mtime: stat.mtimeMs
                });
            }
        }

        const images = Array.from(seen.values()).sort((a, b) => b.mtime - a.mtime);
        return res.status(200).json({ status: true, images });
    } catch (error) {
        console.error('getSundarbanBlogMedia Error:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Failed to load blog media.' });
    }
});

module.exports = {
    getSundarbanBlogs,
    getSundarbanBlogCategories,
    getSundarbanBlogById,
    createSundarbanBlog,
    updateSundarbanBlog,
    toggleSundarbanBlogStatus,
    deleteSundarbanBlog,
    uploadSundarbanBlogImage,
    getSundarbanBlogMedia
};
