"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ReceiptController_1 = require("../controllers/ReceiptController");
const uploadMiddleware_1 = require("../middlewares/uploadMiddleware");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
const receiptController = new ReceiptController_1.ReceiptController();
// POST /api/receipts/upload
// Route to handle receipt upload and OCR processing
router.post('/upload', authMiddleware_1.protect, uploadMiddleware_1.uploadMiddleware.single('receiptImage'), receiptController.uploadAndProcessReceipt.bind(receiptController));
// PUT /api/receipts/:transactionId/confirm
// Route to finalize the parsed receipt after user review
router.put('/:transactionId/confirm', authMiddleware_1.protect, receiptController.confirmTransaction.bind(receiptController));
exports.default = router;
//# sourceMappingURL=receiptRoutes.js.map