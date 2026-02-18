const { db } = require('../../config/firebase');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const asyncHandler = require('../middleware/asyncHandler');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');

exports.signup = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    // Check if user exists with same email
    const userSnapshot = await db.collection('users').where('email', '==', email).get();
    if (!userSnapshot.empty) {
        throw new ApiError(400, 'User already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userRef = await db.collection('users').add({
        name,
        email,
        password: hashedPassword,
        role: role || 'user',
        createdAt: new Date().toISOString()
    });

    const payload = { id: userRef.id, email, role: role || 'user' };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });

    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 24 * 60 * 60 * 1000 // 1 day
    });

    res.status(201).json(
        new ApiResponse(201, {
            user: { id: userRef.id, name, email, role: role || 'user' }
        }, "User registered successfully")
    );
});

exports.login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const userSnapshot = await db.collection('users').where('email', '==', email).get();
    if (userSnapshot.empty) {
        throw new ApiError(400, 'Invalid credentials');
    }

    const userDoc = userSnapshot.docs[0];
    const user = userDoc.data();

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new ApiError(400, 'Invalid credentials');
    }

    const payload = { id: userDoc.id, email: user.email, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });

    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // specific for cross-site auth or strict/lax
        maxAge: 24 * 60 * 60 * 1000 // 1 day
    });

    res.status(200).json(
        new ApiResponse(200, {
            user: { id: userDoc.id, name: user.name, email: user.email, role: user.role }
        }, "User logged in successfully")
    );
});

exports.logout = asyncHandler(async (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
    });

    res.status(200).json(
        new ApiResponse(200, {}, "User logged out successfully")
    );
});
