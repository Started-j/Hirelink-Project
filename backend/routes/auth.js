// backend/routes/auth.js
const express = require('express');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Generate JWT Token
const generateToken = (userId, userType) => {
    return jwt.sign(
        { userId, userType },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
};

// ============================================
// REGISTRATION ENDPOINT
// ============================================
router.post('/register', async (req, res) => {
    try {
        const {
            fullname,
            email,
            phone,
            password,
            confirmPassword,
            userType,
            // Student fields
            rollNumber,
            college,
            major,
            // Recruiter fields
            company,
            position,
            companyEmail,
            // Institute fields
            instituteName,
            designation,
            department
        } = req.body;

        // Validation
        if (!fullname || !email || !phone || !password || !confirmPassword || !userType) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Validate user type
        if (!['student', 'recruiter', 'institute'].includes(userType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user type'
            });
        }

        // Check if passwords match
        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match'
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Create user object
        const userData = {
            fullname,
            email,
            phone,
            password,
            userType
        };

        // Add type-specific data
        if (userType === 'student') {
            if (!rollNumber || !college || !major) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide all student details'
                });
            }
            userData.studentProfile = { rollNumber, college, major };
        } else if (userType === 'recruiter') {
            if (!company || !position || !companyEmail) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide all recruiter details'
                });
            }
            userData.recruiterProfile = { company, position, companyEmail };
        } else if (userType === 'institute') {
            if (!instituteName || !designation || !department) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide all institute details'
                });
            }
            userData.instituteProfile = { instituteName, designation, department };
        }

        // Create user
        const newUser = new User(userData);
        await newUser.save();

        // Generate token
        const token = generateToken(newUser._id, userType);

        // Return response
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: {
                id: newUser._id,
                fullname: newUser.fullname,
                email: newUser.email,
                userType: newUser.userType
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during registration',
            error: error.message
        });
    }
});

// ============================================
// LOGIN ENDPOINT
// ============================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Find user
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Your account has been deactivated'
            });
        }

        // Compare passwords
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Generate token
        const token = generateToken(user._id, user.userType);

        // Return response
        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                fullname: user.fullname,
                email: user.email,
                userType: user.userType
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during login',
            error: error.message
        });
    }
});

// ============================================
// GET CURRENT USER PROFILE
// ============================================
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            user: user.getPublicProfile()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message
        });
    }
});

// ============================================
// GET ALL USERS (excluding passwords)
// ============================================
router.get('/users', authMiddleware, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        const publicUsers = users.map(user => user.getPublicProfile());

        res.status(200).json({
            success: true,
            users: publicUsers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: error.message
        });
    }
});

// ============================================
// VERIFY TOKEN (for frontend validation)
// ============================================
router.post('/verify-token', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        res.status(200).json({
            success: true,
            user: {
                id: user._id,
                userType: user.userType,
                fullname: user.fullname
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Token verification failed'
        });
    }
});

// DEBUG: return request headers (local troubleshooting only)
router.get('/debug-headers', (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            headers: req.headers
        });
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message });
    }
});

// ============================================
// GET ALL STUDENTS (FOR ADMIN DASHBOARD)
// ============================================
router.get('/students', authMiddleware, async (req, res) => {
    try {
        const students = await User.find({ userType: 'student' }).select('_id fullname email studentProfile');
        
        // Map to admin dashboard format
        const formattedStudents = students.map(s => ({
            id: s._id,
            name: s.fullname,
            email: s.email,
            rollNumber: s.studentProfile?.rollNumber || 'N/A',
            dept: s.studentProfile?.major?.substring(0, 3).toUpperCase() || 'N/A',
            cgpa: s.studentProfile?.cgpa || 0,
            placedStatus: s.studentProfile?.placedStatus ? 'Placed' : 'Unplaced',
            placedCompany: s.studentProfile?.placedCompany || '-',
            college: s.studentProfile?.college || 'N/A'
        }));

        res.status(200).json({
            success: true,
            students: formattedStudents,
            count: formattedStudents.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching students',
            error: error.message
        });
    }
});

module.exports = router;
