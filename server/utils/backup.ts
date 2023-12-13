// backup.js
import { MongoClient } from 'mongodb';
import moment from 'moment';

export async function processDatabaseBackup(connection_url: string) {
    console.log("Starting Backup Process")
    const client = new MongoClient(connection_url);
    try {
        await client.connect();

        const sourceDB = client.db() // Assuming your production database is the default one
        // Name of your production collections
        const sourceVolunteerCollection = sourceDB.collection('volunteers');
        const sourceAwardCollection = sourceDB.collection('awards');
        const sourceTrainingCollection = sourceDB.collection('trainings');
        const sourceDocumentsCollection = sourceDB.collection('documents');
        const sourceRolesCollection = sourceDB.collection('roles');
        const sourceEmailsCollection = sourceDB.collection('emails');

        const timestamp = moment().format('DD-MM-YYYY-HH:mm:ss') // Generate a timestamp for uniqueness
        const backupDBName = `backup_${timestamp}`;

        const backupDB = client.db(backupDBName); // Specify the name of the new backup database
        // Name of your backup collections
        const backupVolunteerCollection = backupDB.collection('volunteers');
        const backupAwardCollection = backupDB.collection('awards');
        const backupTrainingCollection = backupDB.collection('trainings');
        const backupDocumentsCollection = backupDB.collection('documents');
        const backupRolesCollection = backupDB.collection('roles');
        const backupEmailsCollection = backupDB.collection('emails');

        // Fetch data from production collections and insert into backup collections
        const volunteerData = await sourceVolunteerCollection.find({}).toArray();
        if (volunteerData.length > 0) {
            await backupVolunteerCollection.insertMany(volunteerData);
            console.log(`Data copied to ${backupDBName}.${'Volunteers'}.`);
        } else {
            console.log('No volunteer data to backup.');
        }

        const awardData = await sourceAwardCollection.find({}).toArray();
        if (awardData.length > 0) {
            await backupAwardCollection.insertMany(awardData);
            console.log(`Data copied to ${backupDBName}.${'Awards'}.`);
        } else {
            console.log('No award data to backup.');
        }

        const trainingData = await sourceTrainingCollection.find({}).toArray();
        if (trainingData.length > 0) {
            await backupTrainingCollection.insertMany(trainingData);
            console.log(`Data copied to ${backupDBName}.${'Training'}.`);
        } else {
            console.log('No training data to backup.');
        }

        const documentsData = await sourceDocumentsCollection.find({}).toArray();
        if (documentsData.length > 0) {
            await backupDocumentsCollection.insertMany(documentsData);
            console.log(`Data copied to ${backupDBName}.${'Documents'}.`);
        } else {
            console.log('No document data to backup.');
        }

        const rolesData = await sourceRolesCollection.find({}).toArray();
        if (rolesData.length > 0) {
            await backupRolesCollection.insertMany(rolesData);
            console.log(`Data copied to ${backupDBName}.${'Roles'}.`);
        } else {
            console.log('No role data to backup.');
        }

        const emailsData = await sourceEmailsCollection.find({}).toArray();
        if (emailsData.length > 0) {
            await backupEmailsCollection.insertMany(emailsData);
            console.log(`Data copied to ${backupDBName}.${'Emails'}.`);
        } else {
            console.log('No email data to backup.');
        }

    } catch (e) {
        console.error(e);
    } finally {
        console.log("Copying data complete. Closing connection...")
        await client.close();
        console.log("Closed connection.")
    }
}