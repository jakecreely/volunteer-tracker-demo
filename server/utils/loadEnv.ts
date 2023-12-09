import dotenv from 'dotenv'

export const loadEnv = () => {
    const env = process.env.NODE_ENV || 'development';
    // Ignores if in production - .env file and local DB not needed
    if (env !== 'production') {
        console.log(`Loading .env.${env}`)
        dotenv.config({ path: `./.env.${env}` });
    }
}