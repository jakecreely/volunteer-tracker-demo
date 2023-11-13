const express = require("express")
const mongoose = require("mongoose")
var cors = require('cors');
const swaggerUi = require('swagger-ui-express'),
  swaggerDocument = require('./swagger.json')
const rateLimit = require('express-rate-limit')
const dotenv = require('dotenv')

// Schema
require('./models/Training')
require('./models/Volunteer')
require('./models/Award')
require('./models/Role')
require('./models/Document')
require('./models/Email')


// Routes
const volunteerRoutes = require('./routes/volunteerRoutes')
const trainingRoutes = require('./routes/trainingRoutes')
const rewardRoutes = require('./routes/awardRoutes')
const roleRoutes = require('./routes/roleRoutes')
const documentRoutes = require('./routes/documentRoutes');
const mailingListRoutes = require('./routes/mailingListRoutes');

const { default: axios } = require("axios");
const { auth } = require("express-oauth2-jwt-bearer");
const { startBackup, startEmailTask } = require("./utils/schedule_scripts");
const env = process.env.NODE_ENV || 'development';
if (env !== 'production') { // This was being loaded twice in hosting, the second time would be undefined
  dotenv.config({ path: `./.env.${env}` });
}
let connection;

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

    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

    resolve(connection)
  })
}

const stopServer = () => {
  return new Promise((resolve, reject) => {
    connection.close(() => {
      resolve()
    })
  })
}

module.exports = { setupServer, stopServer };