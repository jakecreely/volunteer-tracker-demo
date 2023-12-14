import dockerCompose from 'docker-compose';
import path from 'path';
import portscanner from 'portscanner';
import mongoose from 'mongoose';
import { Role } from '../models/Role';
import { Award } from '../models/Award';
import { Volunteer } from '../models/Volunteer';
import { Training } from '../models/Training';
import { Document } from '../models/Document';
import { Email } from '../models/Email';

/**
 * Checks if the Docker database is running.
 * @returns A Promise that resolves to a boolean indicating if the database is running.
 */
const isDockerDBRunning = async (): Promise<boolean> => {
    console.log('Checking if Docker Databases are running')
    return new Promise((resolve, reject) => {
        portscanner.checkPortStatus(27017, '127.0.0.1', (error, status) => {
            if (error) {
                reject(error)
            } else {
                resolve(status === 'open')
            }
        })
    })
}

/**
 * Starts the database by running docker-compose up command.
 * If the docker containers are already running, it logs a message and returns.
 * @returns A Promise that resolves when the database is started.
 */
export const startDB = async (): Promise<void> => {
    if (await isDockerDBRunning()) {
        console.log('Docker Databases already running')
        return
    }
    await dockerCompose.upAll({ cwd: path.join(__dirname), log: true })
    console.log('Docker compose started all database containers')
}

/**
 * Connects to the MongoDB database using the provided connection URL.
 * @param connectionURL The connection URL to the MongoDB database.
 * @returns {Promise<void>} A Promise that resolves when the connection is established successfully.
 */
export const connectToDB = async (connectionURL: string): Promise<void> => {
    if (mongoose.connection.readyState === 1) { // 1 = connected
        console.log('MongoDB database connection already established')
        return
    }

    mongoose.set('strictQuery', true);
    await mongoose.connect(connectionURL);
    mongoose.connection.once("open", function () {
        console.log("MongoDB database connection established successfully");
    });
}

/**
 * Stops all database containers and closes the MongoDB database connection.
 * @returns A Promise that resolves when the operation is complete.
 */
export const stopDB = async (): Promise<void> => {
    const isDockerRunning = await isDockerDBRunning()
    if (!isDockerRunning) {
        console.log('Docker Databases already stopped')
        return
    }        
    
    await mongoose.disconnect();
    console.log('MongoDB database connection closed successfully')

    await dockerCompose.down({ cwd: path.join(__dirname), log: true });
    console.log('Docker compose stopped all database containers')
}

/**
 * Initializes the test database by creating collections for all models.
 * @returns A promise that resolves when all collections have been created.
 */
export const initTestDB = async (): Promise<void> => {
    await Promise.all([
        Role.createCollection(),
        Award.createCollection(),
        Volunteer.createCollection(),
        Training.createCollection(),
        Document.createCollection(),
        Email.createCollection()
    ])
}

/**
 * Deletes all documents from the models in the test database.
 * @returns A promise that resolves when all documents have been deleted.
 */
export const emptyTestDB = async (): Promise<void> => {
    await Promise.all([
        Role.deleteMany({}),
        Award.deleteMany({}),
        Volunteer.deleteMany({}),
        Training.deleteMany({}),
        Document.deleteMany({}),
        Email.deleteMany({})
    ])
}