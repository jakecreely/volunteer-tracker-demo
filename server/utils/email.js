// Load the AWS SDK for Node.js
var AWS = require('aws-sdk');
// Set the region 
AWS.config.update({ region: 'eu-west-2' });

async function sendBulkUpdateEmail(mailList, days, noOfAwards, noOfTraining, noOfDocuments,  noOfBirthdays) {
    const destinations = mailList.map((mail) => {
        return {
            "Destination": {
                "ToAddresses": [mail.emailAddress]
            },
            "ReplacementTemplateData": `{ \"user\":\"${mail.name}\", \"date\":\"${days}\", \"noOfAwards\":\"${noOfAwards}\", \"noOfTraining\":\"${noOfTraining}\", \"noOfDocuments\":\"${noOfDocuments}\",  \"noOfBirthdays\":\"${noOfBirthdays}\" }`
        }
    })

    //Template Params
    var params = {
        "Source":"MH Volunteer Management System <cakecreely@gmail.com>",
        "ConfigurationSetName":"configSet",
        "Template":"mh-upcoming",
        "Destinations": destinations,
        "DefaultTemplateData": `{ \"user\":\"User\", \"date\":\"${days}\", \"noOfAwards\":\"${noOfAwards}\", \"noOfTraining\":\"${noOfTraining}\", \"noOfDocuments\":\"${noOfDocuments}\",  \"noOfBirthdays\":\"${noOfBirthdays}\" }`,
      }

    // Create the promise and SES service object
    var sendPromise = new AWS.SES().sendBulkTemplatedEmail(params).promise();

    // Handle promise's fulfilled/rejected states
    sendPromise.then(
        function (data) {
            console.log(data)
        }).catch(
            function (err) {
                console.error(err, err.stack);
            });
}

async function sendUpdateEmail(name, emailAddress, days, noOfAwards, noOfTraining, noOfDocuments, noOfBirthdays) {
    const params = {
        "Source":"MH Volunteer Management System <cakecreely@gmail.com>",
        "Template":"mh-upcoming",
        "ConfigurationSetName":"configSet",
        "Destination": {
          "ToAddresses": [emailAddress]
        },
        "TemplateData": `{ \"user\":\"${name}\", \"date\":\"${days}\", \"noOfAwards\":\"${noOfAwards}\", \"noOfTraining\":\"${noOfTraining}\", \"noOfDocuments\":\"${noOfDocuments}\", \"noOfBirthdays\":\"${noOfBirthdays}\" }`
      }

    // Create the promise and SES service object
    var sendPromise = new AWS.SES().sendTemplatedEmail(params).promise();

    // Handle promise's fulfilled/rejected states
    sendPromise.then(
        function (data) {
            console.log(data)
        }).catch(
            function (err) {
                console.error(err, err.stack);
            });
}

module.exports = {
    sendBulkUpdateEmail: sendBulkUpdateEmail,
    sendUpdateEmail: sendUpdateEmail
}