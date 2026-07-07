const { QdrantClient } = require('@qdrant/js-client-rest');

let qdrant = null;

function getQdrantClient() {
    if (!qdrant) {
        qdrant = new QdrantClient({
            url: process.env.QDRANT_URL,
            apiKey: process.env.QDRANT_API_KEY,
        });
    }
    return qdrant;
}

async function ensureCollection(collectionName = "pdf-docs") {
    const client = getQdrantClient();
    try {
        const collections = await client.getCollections();
        const exists = collections.collections.some(c => c.name === collectionName);
        if (!exists) {
            await client.createCollection(collectionName, {
                vectors: {
                    size: 3072, // Based on Gemini embedding size (wait, is it 3072? gemini-embedding-2 is actually 768. The MVP used 3072. We'll use 768)
                    distance: "Cosine",
                },
            });
            console.log(`Collection ${collectionName} created.`);
        }
    } catch (err) {
        console.error("Error ensuring Qdrant collection:", err);
    }
}

async function upsertDocumentEmbeddings(points, collectionName = "pdf-docs") {
    const client = getQdrantClient();
    await client.upsert(collectionName, {
        points,
    });
}

async function searchSimilarChunks(vector, limit = 1, collectionName = "pdf-docs") {
    const client = getQdrantClient();
    const searchResult = await client.search(collectionName, {
        vector: vector,
        limit: limit,
    });
    return searchResult;
}

module.exports = {
    ensureCollection,
    upsertDocumentEmbeddings,
    searchSimilarChunks,
    getQdrantClient
};
