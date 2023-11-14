import express from 'express';
import { Server } from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { auth } from 'express-oauth2-jwt-bearer';
import { startBackup, startEmailTask } from './utils/schedule_scripts';

// Models
require('./models/Training')
require('./models/Volunteer')
require('./models/Award')
require('./models/Role')
require('./models/Document')
require('./models/Email')

// Routes 
import volunteerRoutes from './routes/volunteerRoutes';
import trainingRoutes from './routes/trainingRoutes';
import rewardRoutes from './routes/awardRoutes';
import roleRoutes from './routes/roleRoutes';
import documentRoutes from './routes/documentRoutes';
import mailingListRoutes from './routes/mailingListRoutes';

// Load environment variables
const env = process.env.NODE_ENV || 'development';
if (env !== 'production') { // Ignores if in production, this was being loaded twice when deployed
  dotenv.config({path: `./.env.${env}`});
}

let connection: Server;

/**
 * Sets up the server with necessary middleware and routes.
 * @returns A Promise that resolves to the server connection.
 */
const setupServer = () => {
  return new Promise((resolve, reject) => {
    const app = express();

    app.use(cors());
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.use(auth({
      issuerBaseURL: `https://${process.env.AUTH0_DOMAIN}`,
      audience: process.env.AUTH0_AUDIENCE,
    }));

    connection = app.listen(process.env.PORT || 8080, () =>
      console.log(`Server running on port ${process.env.PORT}!`),
    );

    startBackup()
    startEmailTask()

    app.use('/volunteers', volunteerRoutes);
    app.use('/training', trainingRoutes);
    app.use('/awards', rewardRoutes);
    app.use('/roles', roleRoutes);
    app.use('/documents', documentRoutes);
    app.use('/mailing-list', mailingListRoutes);

    resolve(connection)
  })
}

/**
 * Stops the server by closing the connection.
 * @returns A promise that resolves to a string message indicating that the server has been closed.
 */
const stopServer = () => {
  return new Promise((resolve, reject) => {
    connection.close(() => {
      resolve("Server closed")
    })
  })
}

module.exports = { setupServer, stopServer };