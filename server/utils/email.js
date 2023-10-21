// Load the AWS SDK for Node.js
var AWS = require('aws-sdk');
// Set the region 
AWS.config.update({ region: 'eu-west-2' });

async function sendUpdateEmail(name, days, noOfAwards, noOfTraining, noOfDocuments) {
    //Template Params
    var params = {
        Destination: { /* required */
          CcAddresses: [],
          ToAddresses: [
            'jakecreely@gmail.com',
          ]
        },
        Source: 'MH Volunteer Management System <cakecreely@gmail.com>', /* required */
        Template: 'mh-upcoming', /* required */
        TemplateData: `{ \"user\":\"${name}\", \"date\":\"${days}\", \"noOfAwards\":\"${noOfAwards}\", \"noOfTraining\":\"${noOfTraining}\", \"noOfDocuments\":\"${noOfDocuments}\" }`,
        ReplyToAddresses: [],
      };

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

module.exports = sendUpdateEmail;