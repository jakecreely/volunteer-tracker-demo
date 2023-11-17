import express from 'express';
import { Server } from 'http';
import cors from 'cors';
import { auth } from 'express-oauth2-jwt-bearer';
import { startBackup, startEmailTask } from './utils/schedule_scripts';
import dotenv from 'dotenv';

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

let connection: Server;

/**
 * Sets up the server with necessary middleware and routes.
 * @returns A Promise that resolves to the server connection.
 */
export const setupServer = () => {
  return new Promise<Server>((resolve, reject) => {
    const app = express();
    // Handle this so it is not a duplicate with startBackend
    const env = process.env.NODE_ENV || 'development';
    // Ignores if in production - .env file and local DB not needed
    if (env !== 'production') {
        dotenv.config({ path: `./.env.${env}` });
    }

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
export const stopServer = () => {
  return new Promise<void>((resolve, reject) => {
    connection.close((err) => {
      if (err) {
        console.error(err)
        reject(err)
      } else {
        resolve()
      }
    })
  })
}