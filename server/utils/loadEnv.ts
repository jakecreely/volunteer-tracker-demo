import dotenv from 'dotenv'
import path from 'path';

export const loadEnv = () => {
    const env = process.env.NODE_ENV || 'development';
    const isGithubActions = process.env.CI === 'true';
    // Ignores if in production - .env file and local DB not needed
    if (env !== 'production' && !isGithubActions) {
        // This is called from the dist folder, so we need to the root of the server project
        const envPath = path.resolve(process.cwd(), `.env.${env}`);
        console.log(`Loading ${envPath}`)
        const configOutput = dotenv.config({ path: envPath });
        if (configOutput.error) {
            throw configOutput.error;
        }
        console.log(`Loaded ${envPath}`)
    } else {
        console.log('Production environment detected. Skipping .env file load.')
    }
}