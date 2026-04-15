const Datastore = require('nedb-promises');
const path = require('path');

const dbPath = (filename) => path.join(__dirname, 'data', filename);

const db = {
    users: Datastore.create({ filename: dbPath('users.db'), autoload: true }),
    doctors: Datastore.create({ filename: dbPath('doctors.db'), autoload: true }),
    patients: Datastore.create({ filename: dbPath('patients.db'), autoload: true }),
    appointments: Datastore.create({ filename: dbPath('appointments.db'), autoload: true }),
    prescriptions: Datastore.create({ filename: dbPath('prescriptions.db'), autoload: true }),
    bills: Datastore.create({ filename: dbPath('bills.db'), autoload: true }),
    hospitals: Datastore.create({ filename: dbPath('hospitals.db'), autoload: true }),
};

// Helper function to simulate Mongoose's populate
const populate = async (doc, field, store, select = null) => {
    if (!doc) return doc;
    
    const resolve = async (singleDoc) => {
        if (!singleDoc || !singleDoc[field]) return singleDoc;
        const related = await store.findOne({ _id: singleDoc[field] });
        if (related) {
            if (select) {
                const filtered = { _id: related._id };
                select.split(' ').forEach(f => {
                    if (related[f] !== undefined) filtered[f] = related[f];
                });
                singleDoc[field] = filtered;
            } else {
                singleDoc[field] = related;
            }
        }
        return singleDoc;
    };

    if (Array.isArray(doc)) {
        return Promise.all(doc.map(d => resolve({...d})));
    }
    return resolve({...doc});
};

const generateBillNumber = async () => {
    const year = new Date().getFullYear();
    const count = await db.bills.count({});
    return `BILL-${year}-${String(count + 1).padStart(4, '0')}`;
};

module.exports = { db, populate, generateBillNumber };
