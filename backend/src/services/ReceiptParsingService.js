"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReceiptParsingService = void 0;
class ReceiptParsingService {
    /**
     * Mock implementation of an OCR API call (e.g., Google Cloud Vision, AWS Textract)
     * In a real implementation, you would send the buffer to the external API and parse the JSON response.
     */
    async processImage(imageBuffer, mimetype) {
        // TODO: Replace with actual OCR/Vision API logic
        // For now, returning a simulated delay and mock parsed data.
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    merchantName: 'Whole Foods Market',
                    date: new Date(),
                    totalAmount: 42.50,
                    lineItems: [
                        {
                            description: 'Organic Bananas',
                            amount: 2.99,
                            category: 'Groceries'
                        },
                        {
                            description: 'Almond Milk',
                            amount: 4.50,
                            category: 'Groceries'
                        },
                        {
                            description: 'Deli Sandwich',
                            amount: 8.99,
                            category: 'Dining'
                        }
                    ]
                });
            }, 1500); // Simulate network latency
        });
    }
    /**
     * Helper function to match text against predefined categories
     * using a lightweight keyword intent mechanism.
     */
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
exports.ReceiptParsingService = ReceiptParsingService;
//# sourceMappingURL=ReceiptParsingService.js.map