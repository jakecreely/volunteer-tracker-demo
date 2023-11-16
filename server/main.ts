import dotenv from 'dotenv';
import { setupServer } from "./server";
import { connectToDB, startDB } from './db/setup';

/**
 * Starts the backend server by connecting to the database and setting up the server. /n
 * If in development mode, loads environment variables from a .env file and starts the local database.
 * @returns {Promise<void>}
 */
const startBackend = async (): Promise<void> => {
    try {
        const env = process.env.NODE_ENV || 'development';
        // Ignores if in production - .env file and local DB not needed
        if (env !== 'production') {
            dotenv.config({ path: `./.env.${env}` });
            await startDB();  
        }

        // Connect to the database
        const connectionUrl = process.env.CONNECTION_URL;
        if (!connectionUrl) {
            throw new Error('Connection URL not found in environment variables');
        }
        await connectToDB(connectionUrl);

        // Start the server
        await setupServer();
    } catch (err) { 
        console.error(err);
        process.exit(1);
    }
}

startBackend();