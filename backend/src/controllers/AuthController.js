"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const express_1 = require("express");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const generateToken = (id, email) => {
    return jsonwebtoken_1.default.sign({ id, email }, process.env.JWT_SECRET || 'fallback_secret', {
        expiresIn: '30d',
    });
};
class AuthController {
    async register(req, res) {
        try {
            const { email, password, firstName, lastName } = req.body;
            if (!email || !password || !firstName || !lastName) {
                res.status(400).json({ success: false, error: 'Please provide all required fields' });
                return;
            }
            // Check if user exists
            const existingUser = await User_1.User.findOne({ email });
            if (existingUser) {
                res.status(400).json({ success: false, error: 'User already exists with this email' });
                return;
            }
            // Hash password
            const salt = await bcrypt_1.default.genSalt(10);
            const passwordHash = await bcrypt_1.default.hash(password, salt);
            // Create user
            const user = await User_1.User.create({
                email,
                passwordHash,
                firstName,
                lastName,
                profileImage: req.body.profileImage || '',
            });
            const token = generateToken(user.id, user.email);
            res.status(201).json({
                success: true,
                token,
                data: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    profileImage: user.profileImage,
                }
            });
        }
        catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({ success: false, error: 'Server error during registration' });
        }
    }
    async login(req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                res.status(400).json({ success: false, error: 'Please provide email and password' });
                return;
            }
            // Find user and explicitly select passwordHash
            const user = await User_1.User.findOne({ email });
            if (!user) {
                res.status(401).json({ success: false, error: 'Invalid credentials' });
                return;
            }
            const isMatch = await bcrypt_1.default.compare(password, user.passwordHash);
            if (!isMatch) {
                res.status(401).json({ success: false, error: 'Invalid credentials' });
                return;
            }
            const token = generateToken(user.id, user.email);
            res.status(200).json({
                success: true,
                token,
                data: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    profileImage: user.profileImage,
                }
            });
        }
        catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ success: false, error: 'Server error during login' });
        }
    }
    async updateProfile(req, res) {
        try {
            // Assume user ID is attached by authMiddleware to req.user
            const userId = req.user.id;
            const { firstName, lastName, password, profileImage } = req.body;
            
            const user = await User_1.User.findById(userId);
            if (!user) {
                res.status(404).json({ success: false, error: 'User not found' });
                return;
            }

            if (firstName) user.firstName = firstName;
            if (lastName) user.lastName = lastName;
            if (profileImage !== undefined) user.profileImage = profileImage;
            
            if (password) {
                const salt = await bcrypt_1.default.genSalt(10);
                user.passwordHash = await bcrypt_1.default.hash(password, salt);
            }

            await user.save();

            res.status(200).json({
                success: true,
                data: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    profileImage: user.profileImage,
                }
            });
        } catch (error) {
            console.error('Update profile error:', error);
            res.status(500).json({ success: false, error: 'Server error during update' });
        }
    }
}
exports.AuthController = AuthController;
//# sourceMappingURL=AuthController.js.map