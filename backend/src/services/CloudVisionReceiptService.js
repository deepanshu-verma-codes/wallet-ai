"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CloudVisionReceiptService = void 0;
const vision_1 = __importDefault(require("@google-cloud/vision"));
const ReceiptParsingService_1 = require("./ReceiptParsingService"); // From the mock we wrote
class CloudVisionReceiptService {
    client;
    constructor() {
        // This assumes GOOGLE_APPLICATION_CREDENTIALS env var is set
        this.client = new vision_1.default.ImageAnnotatorClient();
    }
    /**
     * Processes the receipt image buffer using Google Cloud Vision's Document Text Detection.
     * Note: In a true production app, you might use Document AI for structured receipt parsing,
     * but Vision API + regex/heuristics works well for a lighter implementation.
     */
    async processImageWithCloudVision(imageBuffer) {
        try {
            // Perform text detection
            const [result] = await this.client.documentTextDetection(imageBuffer);
            const fullText = result.fullTextAnnotation?.text || '';
            if (!fullText) {
                throw new Error('No text found in the image');
            }
            // Basic heuristic parsing of the raw OCR text
            return this.parseRawText(fullText);
        }
        catch (error) {
            console.error('Cloud Vision API Error:', error);
            throw new Error('Failed to analyze receipt image');
        }
    }
    /**
     * A regex-based heuristic parser to extract key information from raw OCR text.
     */
    parseRawText(text) {
        const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        // 1. Extract Merchant Name (Usually the very first line)
        const merchantName = lines[0] || 'Unknown Merchant';
        // 2. Extract Total Amount using Regex looking for "Total", "Amount", etc. followed by a price
        let totalAmount = 0;
        const totalRegex = /(?:total|amount due|balance)(?:\s*:)?\s*\$?(\d+\.\d{2})/i;
        for (const line of lines) {
            const match = line.match(totalRegex);
            if (match && match[1]) {
                totalAmount = parseFloat(match[1]);
                break; // Assume the first total found is the actual total
            }
        }
        // 3. Extract Date using standard Date Regex (MM/DD/YYYY, YYYY-MM-DD)
        let date = new Date();
        const dateRegex = /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/;
        for (const line of lines) {
            const match = line.match(dateRegex);
            if (match && match[1]) {
                const parsedDate = new Date(match[1]);
                if (!isNaN(parsedDate.getTime())) {
                    date = parsedDate;
                    break;
                }
            }
        }
        // 4. Extract Line Items (Prices usually end the line: "Coffee  $4.50" or "Coffee 4.50")
        // We look for lines that contain a description and end with a price-like number
        const lineItems = [];
        const itemRegex = /^(.*?)\s+\$?(\d+\.\d{2})$/;
        for (const line of lines) {
            const match = line.match(itemRegex);
            if (match && match[1] && match[2]) {
                const description = match[1].trim();
                const amount = parseFloat(match[2]);
                // Skip lines that look like totals or taxes
                if (!/(total|tax|subtotal|change)/i.test(description)) {
                    lineItems.push({
                        description,
                        amount,
                        category: this.categorizeLineItem(description)
                    });
                }
            }
        }
        // Fallback if total wasn't explicitly found but we have items
        if (totalAmount === 0 && lineItems.length > 0) {
            totalAmount = lineItems.reduce((sum, item) => sum + item.amount, 0);
        }
        return {
            merchantName,
            date,
            totalAmount,
            lineItems
        };
    }
    categorizeLineItem(description) {
        const text = description.toLowerCase();
        const categoryMap = {
            'Groceries': ['banana', 'milk', 'bread', 'eggs', 'cheese', 'apple'],
            'Dining': ['sandwich', 'burger', 'restaurant', 'coffee', 'starbucks', 'cafe'],
            'Transport': ['uber', 'lyft', 'taxi', 'gas', 'shell', 'chevron'],
            'Utilities': ['electric', 'water', 'internet', 'comcast', 'pg&e'],
        };
        for (const [category, keywords] of Object.entries(categoryMap)) {
            if (keywords.some(keyword => text.includes(keyword))) {
                return category;
            }
        }
        return 'Uncategorized';
    }
}
exports.CloudVisionReceiptService = CloudVisionReceiptService;
//# sourceMappingURL=CloudVisionReceiptService.js.map