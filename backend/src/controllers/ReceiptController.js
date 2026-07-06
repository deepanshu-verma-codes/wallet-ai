"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReceiptController = void 0;
const express_1 = require("express");
const ReceiptParsingService_1 = require("../services/ReceiptParsingService");
const Transaction_1 = require("../models/Transaction");
const mongoose_1 = __importDefault(require("mongoose"));
const parsingService = new ReceiptParsingService_1.ReceiptParsingService();
class ReceiptController {
    /**
     * Handles the upload of a receipt image, parses it via OCR,
     * creates a transaction draft, and returns it to the client.
     */
    async uploadAndProcessReceipt(req, res) {
        try {
            const file = req.file;
            const userId = req.body.userId || req.user?.id; // Assuming user auth middleware attaches `user` to `req`
            if (!file) {
                res.status(400).json({ success: false, error: 'No image file provided' });
                return;
            }
            if (!userId) {
                res.status(401).json({ success: false, error: 'User authentication required' });
                return;
            }
            // 1. Send image to parsing service
            const parsedData = await parsingService.processImage(file.buffer, file.mimetype);
            // 2. Map parsed categories specifically
            const categorizedLineItems = parsedData.lineItems.map(item => ({
                ...item,
                category: item.category || parsingService.categorizeLineItem(item.description)
            }));
            // 3. Create a transaction record
            // We mark it as 'pending' so the user can verify it before finalizing
            const newTransaction = new Transaction_1.Transaction({
                userId: new mongoose_1.default.Types.ObjectId(userId),
                amount: parsedData.totalAmount,
                currency: 'USD',
                date: parsedData.date,
                merchantName: parsedData.merchantName,
                category: categorizedLineItems[0]?.category || 'Uncategorized', // Use first item's category or default
                type: 'expense',
                lineItems: categorizedLineItems,
                status: 'pending'
            });
            const savedTransaction = await newTransaction.save();
            res.status(201).json({
                success: true,
                data: savedTransaction
            });
        }
        catch (error) {
            console.error('Error processing receipt:', error);
            res.status(500).json({
                success: false,
                error: error.message || 'An error occurred while processing the receipt'
            });
        }
    }
    /**
     * Confirms a parsed receipt, moving it from 'pending' to 'completed'.
     * Allows the user to make manual corrections before finalizing.
     */
    async confirmTransaction(req, res) {
        try {
            const { transactionId } = req.params;
            const updates = req.body; // User-corrected data
            const transaction = await Transaction_1.Transaction.findByIdAndUpdate(transactionId, { ...updates, status: 'completed' }, { new: true, runValidators: true });
            if (!transaction) {
                res.status(404).json({ success: false, error: 'Transaction not found' });
                return;
            }
            res.status(200).json({
                success: true,
                data: transaction
            });
        }
        catch (error) {
            console.error('Error confirming transaction:', error);
            res.status(500).json({ success: false, error: 'Failed to confirm transaction' });
        }
    }
}
exports.ReceiptController = ReceiptController;
//# sourceMappingURL=ReceiptController.js.map