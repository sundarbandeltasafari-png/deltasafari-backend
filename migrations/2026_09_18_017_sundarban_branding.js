const db = require('../Connection');

async function runMigration() {
    console.log('--- Running Migration: sundarban_branding ---');

    const columnsToAdd = [
        { name: 'header_logo', def: 'VARCHAR(500) NULL DEFAULT NULL AFTER tagline' },
        { name: 'footer_logo', def: 'VARCHAR(500) NULL DEFAULT NULL AFTER header_logo' },
        { name: 'mobile_logo', def: 'VARCHAR(500) NULL DEFAULT NULL AFTER footer_logo' },
        { name: 'favicon', def: 'VARCHAR(500) NULL DEFAULT NULL AFTER mobile_logo' },
        { name: 'apple_touch_icon', def: 'VARCHAR(500) NULL DEFAULT NULL AFTER favicon' }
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

    console.log('--- Migration completed successfully ---');
    process.exit(0);
}

runMigration().catch((err) => {
    console.error('Fatal migration error:', err);
    process.exit(1);
});
