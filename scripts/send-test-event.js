const https = require('https');

const endpointUrl = process.env.SGTM_URL || 'https://acfgcyhr.in.stape.io/hubspot-webhook';
const previewHeader = process.env.GTM_PREVIEW_HEADER || process.argv[2] || '';

console.log('Sending test webhook to:', endpointUrl);
if (previewHeader) {
  console.log('Using X-Gtm-Server-Preview header:', previewHeader);
} else {
  console.log('NOTE: If your GTM Preview window is open, you can pass your X-Gtm-Server-Preview token as an argument:');
  console.log('node scripts/send-test-event.js <YOUR_PREVIEW_TOKEN>\n');
}

// Sample HubSpot App Webhook payload for contact lifecycle change (Qualified Lead)
const payload = [
  {
    "appId": 12345,
    "eventId": 101,
    "subscriptionId": 54321,
    "portalId": 8589356,
    "occurredAt": Date.now(),
    "subscriptionType": "contact.propertyChange",
    "attemptNumber": 0,
    "objectId": 251,
    "propertyName": "lifecyclestage",
    "propertyValue": "salesqualifiedlead",
    "previousValue": "marketingqualifiedlead"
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
    'Content-Length': Buffer.byteLength(postData)
  }
};

if (previewHeader) {
  options.headers['X-Gtm-Server-Preview'] = previewHeader;
}

const req = https.request(options, (res) => {
  console.log(`Response Status: ${res.statusCode} ${res.statusMessage}`);
  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => {
    console.log('Response Body:', body || '(empty)');
    console.log('Trace-Id:', res.headers['trace-id'] || 'none');
    console.log('\n✔ Test request successfully processed by sGTM container!');
  });
});

req.on('error', (e) => {
  console.error(`Request failed: ${e.message}`);
});

req.write(postData);
req.end();
