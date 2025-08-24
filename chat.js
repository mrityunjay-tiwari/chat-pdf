import readline from 'node:readline/promises';
import Groq from 'groq-sdk';
import { vectorStore } from './indexing.js';


import dotenv from 'dotenv';
dotenv.config();

const groq = new Groq({apiKey : process.env.GROQ_API_KEY})


export async function chat() {
    const rl = readline.createInterface({input : process.stdin, output: process.stdout})
    
    while(true) {
        const question = await rl.question('You : ')
        if(question === 'bye') {
            break;
        }

        // console.log(question);
        const relevantChunks = await vectorStore.similaritySearch(question, 3);
        // console.log(relevantChunks);
        
        const context = relevantChunks.map((chunk) => chunk.pageContent).join('\n')
        // console.log('the required contexts are : ', context);
        
        const userQuery = `Question - ${question} Relevant context : ${context} Answer : `
        const completion = await groq.chat.completions.create({
            model : 'llama-3.3-70b-versatile',
            temperature : 0.5,
            messages : [
                 {
                    role: 'system',
                    content: 'You are an assistant for question answering tasks and you answer the questions asked by user strictly based on the context provided to you. Use the following relevant pieces of retrieved context to answer the question. If information about a question is not in the context provided to you do not answer and say "i do not know this."'
                 },
                 {
                    role : 'user',
                    content: userQuery
                 }
            ]
        })

        console.log('Assistant : ',completion.choices[0].message.content);
        
    }
    
    rl.close()

}

chat();