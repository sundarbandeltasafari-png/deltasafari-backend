const connection = require('../../../Connection');
const md5 = require('md5');
const { buildCondition } = require('../../../helper/modelHelper');


function getParticulrPackageModel(condition) {
    const customcondition = buildCondition(condition)
    return new Promise((resolve, reject) => {
        connection.query(`SELECT * FROM packages_master ${customcondition} ORDER BY id DESC`, [condition], (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}

function setPackageModel(details, condition) {
    const customcondition = buildCondition(condition)
    return new Promise((resolve, reject) => {
        connection.query(`UPDATE packages_master SET ? ${customcondition}`, [details], (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}

function getAllPackageModel() {
    return new Promise((resolve, reject) => {
        connection.query(`SELECT packages_master.*, TRIM(packages_master.title) as title, TRIM(packages_master.title) as name, package_assets.path, package_assets.type as asset_type, package_types.name as package_type_name, to_destination_zone.name as to_destination_name, from_destination_zone.name as from_destination_name, cities.name as city_name FROM packages_master 
            LEFT JOIN package_assets ON packages_master.id = package_assets.package_id AND (package_assets.type = 1 OR package_assets.type IS NULL)
            LEFT JOIN package_types ON packages_master.package_type  = package_types.id 
            LEFT JOIN cities ON packages_master.city = cities.id
            LEFT JOIN zone AS to_destination_zone  ON packages_master.to_destination = to_destination_zone.id 
            LEFT JOIN zone AS from_destination_zone  ON packages_master.from_destination = from_destination_zone.id 
            GROUP BY packages_master.id ORDER BY CASE WHEN packages_master.sort_order IS NULL OR packages_master.sort_order <= 0 THEN 999999 ELSE packages_master.sort_order END ASC, packages_master.id DESC`, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}


function getParticularPackageModel(condition) {
    const customCondition = buildCondition(condition);
    return new Promise((resolve, reject) => {
        connection.query(`SELECT packages_master.*, TRIM(packages_master.title) as title, TRIM(packages_master.title) as name, package_assets.path, package_assets.type as asset_type, package_types.name as package_type_name, to_destination_zone.name as to_destination_name, from_destination_zone.name as from_destination_name, cities.name as city_name FROM packages_master 
            LEFT JOIN package_assets ON packages_master.id = package_assets.package_id AND (package_assets.type = 1 OR package_assets.type IS NULL)
            LEFT JOIN package_types ON packages_master.package_type  = package_types.id 
            LEFT JOIN cities ON packages_master.city = cities.id
            LEFT JOIN zone AS to_destination_zone  ON packages_master.to_destination = to_destination_zone.id 
            LEFT JOIN zone AS from_destination_zone  ON packages_master.from_destination = from_destination_zone.id 
            ${customCondition}
            GROUP BY packages_master.id ORDER BY CASE WHEN packages_master.sort_order IS NULL OR packages_master.sort_order <= 0 THEN 999999 ELSE packages_master.sort_order END ASC, packages_master.id DESC`, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}

function getAllPackageTypesModel(condition) {
    const customCondition = buildCondition(condition)
    return new Promise((resolve, reject) => {
        connection.query(`SELECT * FROM package_types ${customCondition}`, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}

function createPackageModel(packageData) {
    return new Promise((resolve, reject) => {
        connection.query('INSERT INTO packages_master SET ?', packageData, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });

    })
}

function createPackageAssetsModel(packageData) {
    return new Promise((resolve, reject) => {
        connection.query('INSERT INTO package_assets SET ?', packageData, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });

    })
}

function getAllPackageAssetsModel(condition) {
    const customCondition = buildCondition(condition);
    return new Promise((resolve, reject) => {
        connection.query(`SELECT * FROM package_assets ${customCondition} ORDER BY id DESC`, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}


function createPackageItinerariesModel(packageData) {
    return new Promise((resolve, reject) => {
        connection.query('INSERT INTO package_itineraries SET ?', packageData, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });

    })
}

function getAllPackageItinerariesModel(condition) {
    const customCondition = buildCondition(condition);
    return new Promise((resolve, reject) => {
        connection.query(`SELECT * FROM package_itineraries ${customCondition} ORDER BY day_number ASC, id ASC`, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}


function createPackagePoliciesModel(packageData) {
    return new Promise((resolve, reject) => {
        connection.query('INSERT INTO package_policies SET ?', packageData, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });

    })
}

function getAllPackagePoliciesModel(condition) {
    const customCondition = buildCondition(condition);
    return new Promise((resolve, reject) => {
        connection.query(`SELECT * FROM package_policies ${customCondition} ORDER BY id DESC`, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}

function deletePackageModel(condition) {
    const customcondition = buildCondition(condition)
    return new Promise((resolve, reject) => {
        connection.query(`DELETE FROM packages_master ${customcondition}`, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}

function deleteItinerariesModel(condition) {
    const customcondition = buildCondition(condition)
    return new Promise((resolve, reject) => {
        connection.query(`DELETE FROM package_itineraries ${customcondition}`, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}

function deletePoliciesModel(condition) {
    const customcondition = buildCondition(condition)
    return new Promise((resolve, reject) => {
        connection.query(`DELETE FROM package_policies ${customcondition}`, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}

function deleteAssets(condition) {
    const customcondition = buildCondition(condition)
    return new Promise((resolve, reject) => {
        connection.query(`DELETE FROM package_assets ${customcondition}`, (err, rows) => {
            if (err) {
                reject(new Error("Something went worng in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    })
}

function getAllBookingsModel() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT bookings.*, bookings.id as bookings_id, 
            packages_master.title, packages_master.slug, packages_master.duration_days, packages_master.duration_nights, packages_master.package_type,
            package_assets.path, package_assets.type as asset_type, 
            package_types.name as package_type_name, 
            to_destination_zone.name as to_destination_name, 
            from_destination_zone.name as from_destination_name,
            packages_master.inclusions, packages_master.exclusions 
        FROM bookings 
        LEFT JOIN packages_master ON packages_master.id = bookings.package_id 
        LEFT JOIN package_assets ON packages_master.id = package_assets.package_id AND (package_assets.type = 1 OR package_assets.type IS NULL)
        LEFT JOIN package_types ON packages_master.package_type = package_types.id 
        LEFT JOIN zone AS to_destination_zone ON packages_master.to_destination = to_destination_zone.id 
        LEFT JOIN zone AS from_destination_zone ON packages_master.from_destination = from_destination_zone.id 
        GROUP BY bookings.id 
        ORDER BY bookings.id DESC`;

        connection.query(sql, (err, rows) => {
            if (err) {
                reject(new Error("Something went wrong in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    });
}

function getRawPackageByIdModel(id) {
    return new Promise((resolve, reject) => {
        connection.query('SELECT * FROM packages_master WHERE id = ?', [id], (err, rows) => {
            if (err) {
                reject(new Error("Something went wrong in database!" + err?.message));
            }
            if (rows) {
                resolve(JSON.parse(JSON.stringify(rows)));
            } else {
                resolve([]);
            }
        });
    });
}

function checkDuplicateSlugModel(slug, excludeId = null, title = null) {
    return new Promise((resolve, reject) => {
        let query = 'SELECT id, title, slug FROM packages_master WHERE (slug = ? OR title = ?)';
        const queryParams = [slug, title || slug];

        if (excludeId) {
            query += ' AND id != ?';
            queryParams.push(excludeId);
        }

        connection.query(query, queryParams, (err, rows) => {
            if (err) {
                reject(new Error("Database error while checking duplicate slug: " + err?.message));
            } else if (rows && rows.length > 0) {
                resolve(JSON.parse(JSON.stringify(rows[0])));
            } else {
                resolve(null);
            }
        });
    });
}

function getDefaultPoliciesModel() {
    return new Promise((resolve, reject) => {
        connection.query('SELECT default_package_policies FROM site_settings WHERE id = 1 LIMIT 1', (err, rows) => {
            if (err) {
                return reject(new Error("Database error while fetching default policies: " + err?.message));
            }
            if (rows && rows.length > 0 && rows[0].default_package_policies) {
                try {
                    const parsed = JSON.parse(rows[0].default_package_policies);
                    return resolve(parsed);
                } catch (e) {
                    return resolve(null);
                }
            }
            resolve(null);
        });
    });
}

function setDefaultPoliciesModel(policies) {
    return new Promise((resolve, reject) => {
        const jsonStr = typeof policies === 'string' ? policies : JSON.stringify(policies);
        connection.query('UPDATE site_settings SET default_package_policies = ? WHERE id = 1', [jsonStr], (err, result) => {
            if (err) {
                return reject(new Error("Database error while saving default policies: " + err?.message));
            }
            resolve(result);
        });
    });
}

module.exports = {
    getParticulrPackageModel,
    createPackageModel,
    createPackageAssetsModel,
    setPackageModel,
    getAllPackageTypesModel,
    createPackageItinerariesModel,
    createPackagePoliciesModel,
    getAllPackageModel,
    getParticularPackageModel,
    getAllPackagePoliciesModel,
    getAllPackageItinerariesModel,
    getAllPackageAssetsModel,
    deleteItinerariesModel,
    deletePoliciesModel,
    deleteAssets,
    deletePackageModel,
    getAllBookingsModel,
    getRawPackageByIdModel,
    checkDuplicateSlugModel,
    getDefaultPoliciesModel,
    setDefaultPoliciesModel
}