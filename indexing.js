import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
// import { GoogleGenerativeAI } from "@google/generative-ai";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

import { PineconeStore } from "@langchain/pinecone";
import { Pinecone as PineconeClient } from "@pinecone-database/pinecone";
// import { QdrantVectorStore } from "@langchain/qdrant";

// import { GoogleGenAI } from "@google/genai";

import dotenv from 'dotenv';
dotenv.config();

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "text-embedding-004", // or "embedding-001"
  apiKey: process.env.GEMINI_API_KEY,
});

// const embeddings = new OpenAIEmbeddings({
//     model: 'text-embedding-3-small',
// });

// const embeddings = await ai.models.embedContent({
//     model: 'gemini-embedding-001',
// });

// console.log('embeddings : ', embeddings)

const pinecone = new PineconeClient();

const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);

export const vectorStore = new PineconeStore(embeddings, {
  pineconeIndex,
  maxConcurrency: 5,
});

// const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
//   url: process.env.QDRANT_URL,
//   collectionName: "langchainjs-testing",
// });

// console.log('vectorstore embeddings : ', vectorStore);

export async function indexDoc(filePath) {
    const loader = new PDFLoader(filePath, {splitPages: false})
    const docs = await loader.load()

    console.log('docs length : ',docs.length);
    console.log(docs);
    
    const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 100 // for ustructured data this parameter is good enough 
    })
    
    // const texts = await Promise.all(docs.map(async (doc) => {
    //     return await textSplitter.splitText(doc.pageContent)
    // }))

    const texts = await textSplitter.splitText(docs[0].pageContent)

    const documents = texts.map((chunk) => {
        return {
            pageContent : chunk,
            metadata: docs[0].metadata
        }
    })
    console.log('The following are the documents : ',documents);
    await vectorStore.addDocuments(documents)
    
    console.log("The texts are : ", texts);

    }