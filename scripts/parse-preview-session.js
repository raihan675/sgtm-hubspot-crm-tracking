const fs = require('fs');

const path = 'C:/Users/Webanalyticspro BD/Downloads/tag_assistant_otdbovqi_in_stape_io_2026_11_28.json';
const json = JSON.parse(fs.readFileSync(path, 'utf8'));

const m = json.data.containers[0].messages[0];
console.log('Incoming Webhook Body from HubSpot:');
console.log(m.request.body);
