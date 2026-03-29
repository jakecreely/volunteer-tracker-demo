import express from 'express';
import { Server } from 'http';
import cors from 'cors';
import { auth } from 'express-oauth2-jwt-bearer';
import { startBackup, startEmailTask } from './utils/scheduleTasks';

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
import awardRoutes from './routes/awardRoutes';
import roleRoutes from './routes/roleRoutes';
import documentRoutes from './routes/documentRoutes';
import mailingListRoutes from './routes/mailingListRoutes';

let server: Server;

/**
 * Sets up the server with necessary middleware and routes.
 * @returns A Promise that resolves to the server connection.
 */
export const setupServer = () => {
  return new Promise<Server>((resolve, reject) => {
    if (server) {
      console.log('Server already running')
      reject('Server already running')
    }

    const app = express();
    const DEFAULT_PORT = 8080;
    // Handle this so it is not a duplicate with startBackend

    app.use(cors());
    app.options('*', cors());
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.use(auth({
      issuerBaseURL: `https://${process.env.AUTH0_DOMAIN}`,
      audience: process.env.AUTH0_AUDIENCE,
    }));

    server = app.listen(process.env.PORT || DEFAULT_PORT, () => {
      if (process.env.PORT) {
        console.log(`Server running on port ${process.env.PORT}!`)
      } else {
        console.log(`Server running on port ${DEFAULT_PORT}!`)
      }
    });

    startBackup()
    startEmailTask()

    app.use('/volunteers', volunteerRoutes);
    app.use('/training', trainingRoutes);
    app.use('/awards', awardRoutes);
    app.use('/roles', roleRoutes);
    app.use('/documents', documentRoutes);
    app.use('/mailing-list', mailingListRoutes);

    resolve(server)
  })
}

/**
 * Stops the server by closing the connection.
 * @returns A promise that resolves to a string message indicating that the server has been closed.
 */
export const stopServer = () => {
  return new Promise<void>((resolve, reject) => {
    if (!server) {
      console.log('Server already stopped')
      reject('Server already stopped')
    }

    server.close((err) => {
      if (err) {
        console.error(err)
        reject(err)
      } else {
        console.log('Server closed successfully')
        resolve()
      }
    })
  })
}
