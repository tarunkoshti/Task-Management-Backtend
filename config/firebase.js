const admin = require('firebase-admin');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

let db;

try {
    let serviceAccount;

    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './config/serviceAccountKey.json';
    const absolutePath = path.resolve(__dirname, '..', serviceAccountPath);

    try {
        serviceAccount = require(absolutePath);
    } catch (error) {
        throw new Error(`Service account file not found at ${absolutePath}.`);
    }

    // Ensure private_key newlines are correctly handled
    if (serviceAccount.private_key && typeof serviceAccount.private_key === 'string') {
        serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
    }

    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
    console.log('Firebase Admin initialized successfully.');
    db = admin.firestore();
} catch (error) {
    console.error('Firebase Admin initialization error:', error.message);
    process.exit(1);
}

module.exports = { db, admin };
