const fs = require('fs');
const pdfParse = require('pdf-parse');
const { createEmbedding, generateChatResponse } = require('../services/geminiService');
const { ensureCollection, upsertDocumentEmbeddings, searchSimilarChunks } = require('../services/qdrantService');

async function handleUpload(req, res) {
    try {
        if (!req.file) {
            return res.status(400).send("No PDF file uploaded.");
        }

        const dataBuffer = fs.readFileSync(req.file.path);
        const pdfData = await pdfParse(dataBuffer);
        const text = pdfData.text;

        const chunks = text.split("\n\n").filter((chunk) => chunk.trim() !== "");
        const chunkEmbeddings = [];
        
        for (const chunk of chunks) {
            const embedding = await createEmbedding(chunk);
            chunkEmbeddings.push({
                text: chunk,
                embedding
            });
        }

        const points = chunkEmbeddings.map((item, index) => ({
            id: index + 1,
            vector: item.embedding,
            payload: {
                text: item.text,
            }
        }));

        await ensureCollection("pdf-docs");
        await upsertDocumentEmbeddings(points, "pdf-docs");

        res.json({ message: "PDF uploaded and processed successfully", chunksCount: chunks.length });
    } catch (err) {
        console.error("Upload error:", err);
        res.status(500).json({ error: "Error reading or processing PDF" });
    }
}

async function handleChat(req, res) {
    try {
        const { question } = req.body;
        if (!question) {
            return res.status(400).json({ error: "Question is required." });
        }

        const questionEmbedding = await createEmbedding(question);
        
        await ensureCollection("pdf-docs");
        const searchResult = await searchSimilarChunks(questionEmbedding, 1, "pdf-docs");

        if (!searchResult || searchResult.length === 0) {
            return res.status(404).json({ error: "No relevant context found in the uploaded documents." });
        }

        const bestChunk = searchResult[0].payload.text;
        const responseText = await generateChatResponse(bestChunk, question);
        
        res.json({ answer: responseText });
    } catch (err) {
        console.error("Chat error:", err);
        res.status(500).json({ error: "Error generating response" });
    }
}

module.exports = {
    handleUpload,
    handleChat
};
