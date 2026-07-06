"use strict";
require('dotenv').config();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const mongoose_1 = __importDefault(require("mongoose"));
const receiptRoutes_1 = __importDefault(require("./routes/receiptRoutes"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/receipts', receiptRoutes_1.default);
// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Smart Expense Tracker API is running' });
});
// Start Server
const startServer = async () => {
    try {
        // NOTE: Replace with your actual MongoDB URI in a real environment
        const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/expense-tracker';
        await mongoose_1.default.connect(mongoUri);
        console.log('📦 Connected to MongoDB successfully');
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on http://localhost:${PORT}`);
        });
    }
    catch (error) {
        console.error('Failed to start the server:', error);
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=app.js.map