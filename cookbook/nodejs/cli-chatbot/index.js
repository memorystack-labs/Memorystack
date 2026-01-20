/**
 * CLI Chatbot with MemoryStack
 * ============================
 * An interactive terminal chatbot with persistent memory.
 * 
 * Features:
 * - Interactive terminal conversation
 * - Memory context for AI responses
 * - Commands: /search, /memories, /stats, /clear, /help, /quit
 * 
 * Run: npm start
 */

import 'dotenv/config';
import readline from 'readline';
import { MemoryStackClient } from '@memorystack/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import chalk from 'chalk';

// Initialize clients
const memory = new MemoryStackClient({
    apiKey: process.env.MEMORYSTACK_API_KEY,
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

const userId = process.env.USER_ID || 'cli_user';

// Create readline interface
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

// Helper to print colored output
const print = {
    bot: (msg) => console.log(chalk.cyan('🤖 Bot: ') + msg),
    user: (msg) => console.log(chalk.green('👤 You: ') + msg),
    info: (msg) => console.log(chalk.yellow('ℹ️  ') + msg),
    error: (msg) => console.log(chalk.red('❌ ') + msg),
    memory: (msg) => console.log(chalk.magenta('🧠 ') + msg),
};

// Show welcome message
function showWelcome() {
    console.log(chalk.bold.blue('\n╔════════════════════════════════════════════╗'));
    console.log(chalk.bold.blue('║   🧠 MemoryStack CLI Chatbot               ║'));
    console.log(chalk.bold.blue('╚════════════════════════════════════════════╝\n'));
    console.log(chalk.gray('Commands:'));
    console.log(chalk.gray('  /search <query>  - Search your memories'));
    console.log(chalk.gray('  /memories        - List recent memories'));
    console.log(chalk.gray('  /stats           - Show usage statistics'));
    console.log(chalk.gray('  /clear           - Clear conversation history'));
    console.log(chalk.gray('  /help            - Show this help'));
    console.log(chalk.gray('  /quit            - Exit the chatbot\n'));
    print.info(`Chatting as: ${userId}`);
    console.log('');
}

// Chat with AI
async function chat(message) {
    try {
        // Search for relevant memories
        const memories = await memory.search(message, { userId, limit: 5 });

        const context = memories.results?.length
            ? memories.results.map(m => `- ${m.content}`).join('\n')
            : 'No relevant memories yet.';

        // Generate response with Gemini
        const prompt = `You are a helpful AI assistant with memory. Here's what you remember:
${context}

Respond naturally. Reference memories when relevant. Keep responses concise (2-3 sentences).

User: ${message}`;

        const result = await model.generateContent(prompt);
        const reply = result.response.text();

        // Store conversation
        await memory.add(
            [
                { role: 'user', content: message },
                { role: 'assistant', content: reply },
            ],
            { userId, metadata: { source: 'cli-chatbot' } }
        );

        return reply;
    } catch (error) {
        throw error;
    }
}

// Search memories
async function searchMemories(query) {
    if (!query.trim()) {
        print.error('Usage: /search <query>');
        return;
    }

    try {
        const results = await memory.search(query, { userId, limit: 5 });

        if (!results.results?.length) {
            print.info('No memories found for your query.');
            return;
        }

        console.log(chalk.magenta(`\n🔍 Found ${results.results.length} memories:\n`));
        results.results.forEach((m, i) => {
            console.log(chalk.gray(`${i + 1}. `) + m.content.substring(0, 100) + (m.content.length > 100 ? '...' : ''));
        });
        console.log('');
    } catch (error) {
        print.error(`Search failed: ${error.message}`);
    }
}

// List memories
async function listMemories() {
    try {
        const results = await memory.listMemories({ user_id: userId, limit: 10 });

        if (!results.results?.length) {
            print.info('No memories stored yet.');
            return;
        }

        console.log(chalk.magenta(`\n📚 Recent memories (${results.results.length}):\n`));
        results.results.forEach((m, i) => {
            console.log(chalk.gray(`${i + 1}. `) + m.content.substring(0, 80) + (m.content.length > 80 ? '...' : ''));
        });
        console.log('');
    } catch (error) {
        print.error(`Failed to list memories: ${error.message}`);
    }
}

// Show stats
async function showStats() {
    try {
        const stats = await memory.getStats();
        console.log(chalk.magenta('\n📊 Memory Statistics:\n'));
        console.log(`  Total Memories: ${stats.totals?.memories || stats.totals?.total_memories || 'N/A'}`);
        console.log(`  API Calls: ${stats.usage?.api_calls || 'N/A'}`);
        console.log(`  Plan: ${stats.plan_tier || 'N/A'}`);
        console.log('');
    } catch (error) {
        print.error(`Failed to get stats: ${error.message}`);
    }
}

// Process user input
async function processInput(input) {
    const trimmed = input.trim();

    if (!trimmed) return;

    // Handle commands
    if (trimmed.startsWith('/')) {
        const [command, ...args] = trimmed.split(' ');
        const query = args.join(' ');

        switch (command.toLowerCase()) {
            case '/search':
                await searchMemories(query);
                break;
            case '/memories':
                await listMemories();
                break;
            case '/stats':
                await showStats();
                break;
            case '/clear':
                console.clear();
                showWelcome();
                print.info('Conversation cleared (memories are still stored)');
                break;
            case '/help':
                showWelcome();
                break;
            case '/quit':
            case '/exit':
                print.info('Goodbye! Your memories are safely stored. 👋');
                rl.close();
                process.exit(0);
                break;
            default:
                print.error(`Unknown command: ${command}. Type /help for available commands.`);
        }
        return;
    }

    // Regular chat
    try {
        process.stdout.write(chalk.cyan('🤖 Bot: ') + chalk.gray('thinking...'));
        const reply = await chat(trimmed);
        process.stdout.clearLine(0);
        process.stdout.cursorTo(0);
        print.bot(reply);
    } catch (error) {
        process.stdout.clearLine(0);
        process.stdout.cursorTo(0);
        print.error(`Error: ${error.message}`);
    }
}

// Main loop
function prompt() {
    rl.question(chalk.green('👤 You: '), async (input) => {
        await processInput(input);
        prompt();
    });
}

// Start the chatbot
showWelcome();
prompt();

// Handle exit
rl.on('close', () => {
    process.exit(0);
});
