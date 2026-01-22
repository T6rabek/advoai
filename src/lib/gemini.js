// Gemini API Client for Advo AI - v3.0 with Streaming Support

import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Safety settings for legal content
const safetySettings = [
    {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_ONLY_HIGH',
    },
    {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
    },
    {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_ONLY_HIGH',
    },
    {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
    },
];

// Get the model with optional system instruction
export function getGeminiModel(systemInstruction = null) {
    const config = {
        model: 'gemini-2.0-flash',
        generationConfig: {
            temperature: 0.7,
            topP: 0.9,
            topK: 40,
            maxOutputTokens: 4096,
        },
        safetySettings,
    };

    // Add system instruction if provided
    if (systemInstruction) {
        config.systemInstruction = systemInstruction;
    }

    return genAI.getGenerativeModel(config);
}

// Streaming response generator - PRIMARY METHOD for v3.0
export async function* streamGenerateResponse(systemPrompt, userMessage, conversationHistory = []) {
    try {
        const model = getGeminiModel(systemPrompt);

        // Convert history to Gemini format
        const history = conversationHistory.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }]
        }));

        // Start chat with history
        const chat = model.startChat({ history });

        // Stream the response
        const result = await chat.sendMessageStream(userMessage);

        for await (const chunk of result.stream) {
            const text = chunk.text();
            if (text) {
                yield text;
            }
        }
    } catch (error) {
        console.error('Gemini Streaming Error:', error);

        // Yield error message so it can be displayed
        if (error.message?.includes('API_KEY')) {
            yield '\n\n❌ Xatolik: API kaliti noto\'g\'ri yoki mavjud emas.';
        } else if (error.message?.includes('quota')) {
            yield '\n\n❌ Xatolik: API limiti tugadi. Keyinroq urinib ko\'ring.';
        } else if (error.message?.includes('SAFETY')) {
            yield '\n\n⚠️ Xabar xavfsizlik filtri tomonidan bloklandi.';
        } else {
            yield `\n\n❌ Xatolik: ${error.message || 'Noma\'lum xatolik yuz berdi'}`;
        }
    }
}

// Non-streaming response (fallback/legacy)
export async function generateResponse(systemPrompt, userMessage, conversationHistory = []) {
    try {
        const model = getGeminiModel(systemPrompt);

        // Convert history to Gemini format
        const history = conversationHistory.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }]
        }));

        // Start chat with history
        const chat = model.startChat({ history });
        const result = await chat.sendMessage(userMessage);
        const response = await result.response;
        const text = response.text();

        return {
            success: true,
            response: text
        };
    } catch (error) {
        console.error('Gemini API Error:', error);

        if (error.message?.includes('API_KEY')) {
            return {
                success: false,
                error: 'API key is missing or invalid'
            };
        }

        if (error.message?.includes('quota')) {
            return {
                success: false,
                error: 'API quota exceeded. Please try again later.'
            };
        }

        if (error.message?.includes('SAFETY')) {
            return {
                success: false,
                error: 'Content was blocked by safety filters'
            };
        }

        return {
            success: false,
            error: error.message || 'Unknown error occurred'
        };
    }
}

// Check if API key is configured
export function isConfigured() {
    return !!process.env.GEMINI_API_KEY;
}







