const db = require('../Connection');

async function runMigration() {
    console.log('--- Running Migration: sundarban_google_auth ---');

    const columnsToAdd = [
        { name: 'google_client_id', def: 'VARCHAR(255) NULL DEFAULT NULL' },
        { name: 'google_client_secret', def: 'VARCHAR(255) NULL DEFAULT NULL' },
        { name: 'enable_google_login', def: 'TINYINT(1) DEFAULT 1' }
    ];

    for (const col of columnsToAdd) {
        await new Promise((resolve) => {
            const checkSql = `SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'sundarban_settings' AND COLUMN_NAME = ?`;
            db.query(checkSql, [col.name], (err, rows) => {
                if (err) {
                    console.error(`Error checking column ${col.name}:`, err.message);
                    return resolve();
                }
                if (rows[0].cnt === 0) {
                    const alterSql = `ALTER TABLE sundarban_settings ADD COLUMN ${col.name} ${col.def}`;
                    db.query(alterSql, (alterErr) => {
                        if (alterErr) {
                            console.error(`Error adding column ${col.name}:`, alterErr.message);
                        } else {
                            console.log(`[SUCCESS] Added column ${col.name} to sundarban_settings`);
                        }
                        resolve();
                    });
                } else {
                    console.log(`[INFO] Column ${col.name} already exists in sundarban_settings`);
                    resolve();
                }
            });
        });
    }

    // Seed with existing values from site_settings if available
    db.query(`SELECT google_client_id, google_client_secret, enable_google_login FROM site_settings LIMIT 1`, (err, rows) => {
        if (!err && rows && rows.length > 0) {
            const { google_client_id, google_client_secret, enable_google_login } = rows[0];
            db.query(
                `UPDATE sundarban_settings SET google_client_id = COALESCE(google_client_id, ?), google_client_secret = COALESCE(google_client_secret, ?), enable_google_login = COALESCE(enable_google_login, ?) WHERE id = 1`,
                [google_client_id, google_client_secret, enable_google_login],
                () => {
                    console.log('[SUCCESS] Seeded existing Google OAuth credentials into sundarban_settings');
                    process.exit(0);
                }
            );
        } else {
            process.exit(0);
        }
    });
}

runMigration().catch((err) => {
    console.error('Fatal migration error:', err);
    process.exit(1);
});
