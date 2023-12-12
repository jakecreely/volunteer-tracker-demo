// backup.js
import { MongoClient } from 'mongodb';
import moment from 'moment';

export async function performBackup(connection_url: string) {
    console.log("Starting Backup Process")
    const client = new MongoClient(connection_url);
    try {
        await client.connect();

        const sourceDB = client.db() // Assuming your production database is the default one
        const sourceVolunteerCollection = sourceDB.collection('volunteers'); // Name of your production collection
        const sourceAwardCollection = sourceDB.collection('awards'); // Name of your production collection
        const sourceTrainingCollection = sourceDB.collection('trainings'); // Name of your production collection
        const sourceDocumentsCollection = sourceDB.collection('documents'); // Name of your production collection
        const sourceRolesCollection = sourceDB.collection('roles'); // Name of your production collection
        const sourceEmailsCollection = sourceDB.collection('emails'); // Name of your production collection

        const timestamp = moment().format('DD-MM-YYYY-HH:mm:ss') // Generate a timestamp for uniqueness - UK time
        const backupDBName = `backup_${timestamp}`;

        const backupDB = client.db(backupDBName); // Name of the new backup database
        const backupVolunteerCollection = backupDB.collection('volunteers'); // Name of your backup collection
        const backupAwardCollection = backupDB.collection('awards'); // Name of your backup collection
        const backupTrainingCollection = backupDB.collection('trainings'); // Name of your backup collection
        const backupDocumentsCollection = backupDB.collection('documents'); // Name of your backup collection
        const backupRolesCollection = backupDB.collection('roles'); // Name of your backup collection
        const backupEmailsCollection = backupDB.collection('emails'); // Name of your backup collection

        // Fetch data from production collection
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
        console.log("Copying data complete. Closing connection.")
        await client.close();
        process.exit();
    }
}