const { GoogleGenAI } = require("@google/genai");

let ai = null;

function getAIClient() {
    if (!ai) {
        if (!process.env.GEMINI_API_KEY) {
            console.warn("GEMINI_API_KEY is missing!");
        }
        ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });
    }
    return ai;
}

async function createEmbedding(text) {
    const client = getAIClient();
    const response = await client.models.embedContent({
        model: "gemini-embedding-2",
        contents: text,
    });
    return response.embeddings[0].values;
}

async function generateChatResponse(context, question) {
    const client = getAIClient();
    const response = await client.models.generateContent({
        model: 'gemini-2.5-flash-lite',
        contents: `Answer the question using this context: ${context} Question: ${question}`,
    });
    return response.text;
}

module.exports = {
    createEmbedding,
    generateChatResponse
};
