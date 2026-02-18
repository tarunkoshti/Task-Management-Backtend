const asyncHandler = require('../middleware/asyncHandler');
const { db } = require('../../config/firebase');
const { ApiResponse } = require('../utils/ApiResponse');

exports.getAllUsers = asyncHandler(async (req, res) => {
    const usersSnapshot = await db.collection('users').orderBy('createdAt', 'desc').get();
    const users = usersSnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name,
        email: doc.data().email,
        role: doc.data().role
    })).filter(user => user.role !== 'admin');

    res.status(200).json(
        new ApiResponse(200, users, "Users fetched successfully")
    );
});
