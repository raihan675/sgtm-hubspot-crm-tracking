const https = require('https');

const endpointUrl = process.env.SGTM_URL || 'https://otdbovqi.in.stape.io/hubspot-webhook';
const previewHeader = process.argv[2] || 'ZW52LTZ8OXYzVVhmQS1tb0Vsd0o2MklVSUdBUXwxYTIyMzI0YWFmYTMxYjU0ZmVmNmI=';

// Payload matching user's real HubSpot webhook for Lead Status In Progress
const payload = [
  {
    "appId": 12345,
    "eventId": 1001,
    "subscriptionId": 54321,
    "portalId": 50516291,
    "occurredAt": Date.now(),
    "subscriptionType": "contact.propertyChange",
    "attemptNumber": 0,
    "objectId": 264702331752,
    "propertyName": "hs_lead_status",
    "propertyValue": "IN_PROGRESS",
    "previousValue": "NEW"
  }
];

const postData = JSON.stringify(payload);
const url = new URL(endpointUrl);

const options = {
  hostname: url.hostname,
  port: url.port || 443,
  path: url.pathname,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData),
    'X-Gtm-Server-Preview': previewHeader
  }
};

console.log('Sending test webhook to:', endpointUrl);
console.log('Using X-Gtm-Server-Preview header:', previewHeader);

const req = https.request(options, (res) => {
  console.log(`Response Status: ${res.statusCode} ${res.statusMessage}`);
  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => {
    console.log('Response Body:', body || '(empty)');
    console.log('Trace-Id:', res.headers['trace-id'] || 'none');
    console.log('\n✔ Webhook successfully sent to sGTM with active preview header!');
  });
});

req.on('error', (e) => {
  console.error(`Request failed: ${e.message}`);
});

req.write(postData);
req.end();
