___INFO___

{
  "type": "CLIENT",
  "id": "hubspot_workflow_ingest_client",
  "version": 1,
  "securityGroups": [],
  "displayName": "HubSpot Workflow Ingest Client",
  "description": "Receives, authenticates, and parses HTTP POST webhooks sent from HubSpot Workflow Automation, transforming CRM events into standardized event data for Meta CAPI, Google Ads, GA4, and TikTok.",
  "containerContexts": [
    "SERVER"
  ],
  "brand": {
    "id": "brand_hubspot",
    "displayName": "HubSpot"
  }
}

___TEMPLATE_PARAMETERS___

[
  {
    "type": "GROUP",
    "name": "routingSettings",
    "displayName": "Endpoint & Routing Configuration",
    "subParams": [
      {
        "type": "TEXT",
        "name": "webhookPath",
        "displayName": "Webhook Request Path",
        "defaultValue": "/hubspot-crm-event",
        "simpleValueType": true,
        "help": "The path on your Server GTM container where HubSpot workflows send POST requests (e.g. /hubspot-crm-event or /hubspot-webhook)."
      },
      {
        "type": "TEXT",
        "name": "sharedSecret",
        "displayName": "Shared Secret / Auth Token (Optional)",
        "simpleValueType": true,
        "help": "If provided, incoming requests must include this token via 'x-hubspot-secret' header or '?auth_token=' query parameter. Unauthorized requests will be rejected with HTTP 401."
      },
      {
        "type": "TEXT",
        "name": "defaultCurrency",
        "displayName": "Default Currency Code",
        "defaultValue": "USD",
        "simpleValueType": true,
        "help": "3-letter ISO currency code used when no currency is specified in deal events."
      }
    ]
  },
  {
    "type": "GROUP",
    "name": "conversionMapping",
    "displayName": "Advertising Platform Event Mapping",
    "subParams": [
      {
        "type": "CHECKBOX",
        "name": "mapToStandardAdEvents",
        "checkboxText": "Map to Standard Ad Conversion Names (Meta CAPI & Google Ads)",
        "defaultValue": true,
        "help": "When enabled, automatically maps Closed Won deals to 'Purchase', Qualified Leads/SQLs to 'QualifiedLead', and Demo/Meeting bookings to 'Schedule'."
      },
      {
        "type": "CHECKBOX",
        "name": "enableUnqualifiedEvents",
        "checkboxText": "Forward Negative / Disqualified Events",
        "defaultValue": false,
        "help": "If unchecked, safely drops events for 'Unqualified', 'Bad timing', and 'Closed Lost' to prevent ad algorithms from optimizing for low-quality leads."
      },
      {
        "type": "CHECKBOX",
        "name": "omitEmptyParams",
        "checkboxText": "Omit Empty Parameters from Event Data (Clean Debug View)",
        "defaultValue": true,
        "help": "Suppresses empty string parameters so only populated attribution and customer signals appear in the Server GTM Preview debugger."
      }
    ]
  }
]

___SANDBOXED_JS_FOR_SERVER___

const claimRequest = require('claimRequest');
const getRequestPath = require('getRequestPath');
const getRequestMethod = require('getRequestMethod');
const getRequestBody = require('getRequestBody');
const getRequestHeader = require('getRequestHeader');
const getRequestQueryString = require('getRequestQueryString');
const setResponseStatus = require('setResponseStatus');
const setResponseHeader = require('setResponseHeader');
const setResponseBody = require('setResponseBody');
const returnResponse = require('returnResponse');
const runContainer = require('runContainer');
const JSON = require('JSON');
const getTimestampMillis = require('getTimestampMillis');
const makeString = require('makeString');

const expectedPath = data.webhookPath || '/hubspot-crm-event';
const requestPath = getRequestPath();

// Step 1: Check request path
if (requestPath !== expectedPath && requestPath !== (expectedPath + '/')) {
  // Also accept fallback /hubspot-webhook if configured
  if (expectedPath !== '/hubspot-webhook' && requestPath === '/hubspot-webhook') {
    // allow matching
  } else {
    return;
  }
}

// Step 2: Validate HTTP method
if (getRequestMethod() !== 'POST') {
  setResponseStatus(405);
  setResponseHeader('Content-Type', 'application/json');
  setResponseBody(JSON.stringify({ error: 'Method Not Allowed' }));
  returnResponse();
  return;
}

// Step 3: Claim incoming request
claimRequest();

// Helper: Query parameter parser using getRequestQueryString
function getQueryParam(key) {
  const qs = getRequestQueryString();
  if (!qs) return '';
  const pairs = qs.split('&');
  for (let i = 0; i < pairs.length; i++) {
    const pair = pairs[i].split('=');
    if (pair[0] === key) {
      return pair[1] ? pair[1] : '';
    }
  }
  return '';
}

// Step 4: Validate Shared Secret / Authentication Token (if configured)
if (data.sharedSecret && data.sharedSecret !== '') {
  const incomingHeaderSecret = getRequestHeader('x-hubspot-secret');
  const incomingQuerySecret = getQueryParam('auth_token');
  const authHeader = getRequestHeader('authorization') || '';
  let bearerToken = '';
  if (authHeader.indexOf('Bearer ') === 0) {
    bearerToken = authHeader.substring(7);
  }

  const validToken = incomingHeaderSecret || incomingQuerySecret || bearerToken;
  if (!validToken || validToken !== data.sharedSecret) {
    setResponseStatus(401);
    setResponseHeader('Content-Type', 'application/json');
    setResponseBody(JSON.stringify({ error: 'Unauthorized: Invalid or missing authentication token' }));
    returnResponse();
    return;
  }
}

// Step 5: Parse Request Body
const rawBody = getRequestBody();
if (!rawBody) {
  setResponseStatus(400);
  setResponseHeader('Content-Type', 'application/json');
  setResponseBody(JSON.stringify({ error: 'Bad Request: Empty request body' }));
  returnResponse();
  return;
}

const payload = JSON.parse(rawBody);
if (!payload) {
  setResponseStatus(400);
  setResponseHeader('Content-Type', 'application/json');
  setResponseBody(JSON.stringify({ error: 'Bad Request: Malformed JSON payload' }));
  returnResponse();
  return;
}

// Helper: Sanitize string to lowercase alphanumeric with underscores
function sanitizeIdentifier(str) {
  if (!str) return '';
  const s = makeString(str).toLowerCase();
  let result = '';
  const allowed = 'abcdefghijklmnopqrstuvwxyz0123456789_';
  for (let i = 0; i < s.length; i++) {
    const ch = s.charAt(i);
    if (ch === ' ' || ch === '-' || ch === '.') {
      result += '_';
    } else if (allowed.indexOf(ch) !== -1) {
      result += ch;
    }
  }
  return result;
}

// Helper: Parse numerical values safely
function parseNumber(val) {
  if (typeof val === 'number') return val;
  if (!val || typeof val !== 'string') return 0;
  let res = '';
  const allowed = '0123456789.-';
  for (let i = 0; i < val.length; i++) {
    const c = val.charAt(i);
    if (allowed.indexOf(c) !== -1) {
      res += c;
    }
  }
  const n = res ? (res - 0) : 0;
  return (n || n === 0) ? n : 0;
}

// Helper: Get property from flat or nested sources
function getParam(primaryKey, nestedObjName, nestedKey) {
  if (payload[primaryKey] !== undefined && payload[primaryKey] !== null && payload[primaryKey] !== '') {
    return makeString(payload[primaryKey]);
  }
  if (nestedObjName && payload[nestedObjName] && payload[nestedObjName][nestedKey] !== undefined) {
    const val = payload[nestedObjName][nestedKey];
    if (val !== null && val !== '') {
      return makeString(val);
    }
  }
  return '';
}

// Step 6: Extract Core Identifiers & Properties
const eventType = getParam('event_type', '', '') || 'crm_event';
const objectType = getParam('object_type', 'object', 'objectType') || 'contact';
const objectId = getParam('object_id', 'object', 'objectId') || getParam('hs_object_id', '', '') || '0';
const leadStatus = getParam('lead_status', 'status_details', 'new_status') || getParam('hs_lead_status', '', '');
const lifecycleStage = getParam('lifecycle_stage', 'status_details', 'new_status') || getParam('lifecyclestage', '', '');
const dealStage = getParam('deal_stage', 'deal_data', 'deal_stage') || getParam('dealstage', '', '');
const dealName = getParam('deal_name', 'deal_data', 'deal_name') || getParam('dealname', '', '');
const pipelineId = getParam('pipeline_id', 'deal_data', 'pipeline_id') || getParam('pipeline', '', '');
const rawAmount = getParam('amount', 'deal_data', 'amount');
const currency = getParam('currency', 'deal_data', 'currency') || data.defaultCurrency || 'USD';

// Step 7: Filter Unqualified / Negative Events if configured
const sLeadStatus = sanitizeIdentifier(leadStatus);
const sDealStage = sanitizeIdentifier(dealStage);
if (data.enableUnqualifiedEvents === false) {
  if (sLeadStatus === 'unqualified' || sLeadStatus === 'bad_timing' || sDealStage === 'closed_lost' || sDealStage === 'closedlost') {
    setResponseStatus(200);
    setResponseHeader('Content-Type', 'application/json');
    setResponseBody(JSON.stringify({ status: 'ignored', reason: 'Disqualified / Negative event filtered out by configuration' }));
    returnResponse();
    return;
  }
}

// Step 8: Determine Event Name & Standard Ad Platform Mappings
let rawEventName = getParam('event_name', '', '');
let standardEventName = '';
const isDeal = (objectType.toLowerCase() === 'deal') || (dealStage !== '');

if (rawEventName) {
  standardEventName = sanitizeIdentifier(rawEventName);
} else if (dealStage) {
  standardEventName = 'deal_' + sDealStage;
} else if (leadStatus) {
  standardEventName = 'lead_status_' + sLeadStatus;
} else if (lifecycleStage) {
  standardEventName = 'lifecycle_' + sanitizeIdentifier(lifecycleStage);
} else {
  standardEventName = 'hubspot_' + sanitizeIdentifier(eventType);
}

// Ad Platform Standard Event Mapping (Meta CAPI / Google Ads / GA4)
let mappedAdEvent = standardEventName;
if (data.mapToStandardAdEvents !== false) {
  if (sDealStage === 'closed_won' || sDealStage === 'closedwon') {
    mappedAdEvent = 'Purchase';
  } else if (sDealStage === 'appointment_scheduled' || sDealStage === 'appointmentscheduled') {
    mappedAdEvent = 'Schedule';
  } else if (sDealStage === 'contract_sent' || sDealStage === 'contractsent') {
    mappedAdEvent = 'InitiateCheckout';
  } else if (sLeadStatus === 'qualified' || sLeadStatus === 'open_deal') {
    mappedAdEvent = 'QualifiedLead';
  } else if (sLeadStatus === 'in_progress') {
    mappedAdEvent = 'Contact';
  } else if (sanitizeIdentifier(lifecycleStage) === 'salesqualifiedlead' || sanitizeIdentifier(lifecycleStage) === 'sql') {
    mappedAdEvent = 'QualifiedLead';
  } else if (sanitizeIdentifier(lifecycleStage) === 'customer') {
    mappedAdEvent = 'Purchase';
  } else if (sanitizeIdentifier(lifecycleStage) === 'lead') {
    mappedAdEvent = 'Lead';
  }
}

// Step 9: Timestamps & Event ID
const currentMillis = getTimestampMillis();
const eventTimeSec = (currentMillis - (currentMillis % 1000)) / 1000;
const uniqueEventId = 'hs_' + objectType + '_' + objectId + '_' + standardEventName + '_' + eventTimeSec;

// Step 10: Extract Customer Data (user_data)
const emailRaw = getParam('email', 'customer_data', 'email');
const phoneRaw = getParam('phone', 'customer_data', 'phone') || getParam('mobilephone', 'customer_data', 'mobilephone');
const firstName = getParam('firstname', 'customer_data', 'firstname');
const lastName = getParam('lastname', 'customer_data', 'lastname');
const city = getParam('city', 'customer_data', 'city');
const state = getParam('state', 'customer_data', 'state');
const zip = getParam('zip', 'customer_data', 'zip');
const country = getParam('country', 'customer_data', 'country');

const userData = {};
if (emailRaw) userData.email_address = emailRaw.toLowerCase();
if (phoneRaw) userData.phone_number = phoneRaw;
if (firstName) userData.first_name = firstName;
if (lastName) userData.last_name = lastName;

const address = {};
if (city) address.city = city;
if (state) address.region = state;
if (zip) address.postal_code = zip;
if (country) address.country = country;
if (city || state || zip || country) {
  userData.address = address;
}

// Step 11: Attribution Data Normalization
const gclid = getParam('gclid', 'attribution_data', 'gclid');
const gbraid = getParam('gbraid', 'attribution_data', 'gbraid');
const wbraid = getParam('wbraid', 'attribution_data', 'wbraid');
let fbclid = getParam('fbclid', 'attribution_data', 'fbclid');
let fbc = getParam('fbc', 'attribution_data', 'fbc');
let fbp = getParam('fbp', 'attribution_data', 'fbp');
const ttclid = getParam('ttclid', 'attribution_data', 'ttclid');
const msclkid = getParam('msclkid', 'attribution_data', 'msclkid');
const liFatId = getParam('li_fat_id', 'attribution_data', 'li_fat_id');
const clientId = getParam('client_id', 'attribution_data', 'client_id');
const utmSource = getParam('utm_source', 'attribution_data', 'utm_source');
const utmMedium = getParam('utm_medium', 'attribution_data', 'utm_medium');
const utmCampaign = getParam('utm_campaign', 'attribution_data', 'utm_campaign');
const utmTerm = getParam('utm_term', 'attribution_data', 'utm_term');
const utmContent = getParam('utm_content', 'attribution_data', 'utm_content');
const originalSource = getParam('original_source', 'attribution_data', 'original_traffic_source');
const landingPageUrl = getParam('first_page_seen', 'attribution_data', 'landing_page_url');
const referrerUrl = getParam('last_page_seen', 'attribution_data', 'referrer_url');

// Meta CAPI _fbc Cookie Synthesis
if (!fbc && fbclid) {
  fbc = 'fb.1.' + currentMillis + '.' + fbclid;
}
if (fbc) userData.fbc = fbc;
if (fbp) userData.fbp = fbp;

// Helper: Add to attribution object
const attributionData = {};
function addAttr(k, v) {
  if (data.omitEmptyParams !== false) {
    if (v && v !== '') attributionData[k] = v;
  } else {
    attributionData[k] = v || '';
  }
}
addAttr('gclid', gclid);
addAttr('gbraid', gbraid);
addAttr('wbraid', wbraid);
addAttr('fbclid', fbclid);
addAttr('fbc', fbc);
addAttr('fbp', fbp);
addAttr('ttclid', ttclid);
addAttr('msclkid', msclkid);
addAttr('li_fat_id', liFatId);
addAttr('client_id', clientId);
addAttr('utm_source', utmSource);
addAttr('utm_medium', utmMedium);
addAttr('utm_campaign', utmCampaign);
addAttr('utm_term', utmTerm);
addAttr('utm_content', utmContent);
addAttr('original_traffic_source', originalSource);
addAttr('landing_page_url', landingPageUrl);
addAttr('referrer_url', referrerUrl);

// Step 12: Financial & Revenue Values
const numericAmount = parseNumber(rawAmount);

// Step 13: Build Standardized Event Data Object
const eventData = {
  event_name: mappedAdEvent,
  hubspot_event_name: standardEventName,
  event_id: uniqueEventId,
  event_time: eventTimeSec,
  event_source: 'crm',
  action_source: 'system_generated',
  crm_platform: 'hubspot',
  crm_object_type: objectType,
  crm_object_id: objectId,
  user_data: userData,
  attribution_data: attributionData
};

if (leadStatus) eventData.lead_status = leadStatus;
if (lifecycleStage) eventData.lifecycle_stage = lifecycleStage;
if (clientId) eventData.client_id = clientId;
if (gclid) eventData.gclid = gclid;
if (fbc) eventData.fbc = fbc;
if (fbp) eventData.fbp = fbp;

if (isDeal || numericAmount > 0) {
  eventData.value = numericAmount;
  eventData.currency = currency;
  eventData.deal_data = {
    deal_id: objectId,
    deal_name: dealName,
    pipeline_id: pipelineId,
    deal_stage: dealStage,
    amount: numericAmount,
    currency: currency
  };
}

// Step 14: Dispatch into Server GTM Event Processing Pipeline
runContainer(eventData, () => {
  setResponseStatus(200);
  setResponseHeader('Content-Type', 'application/json');
  setResponseBody(JSON.stringify({
    status: 'success',
    event_name: mappedAdEvent,
    hubspot_event: standardEventName,
    event_id: uniqueEventId
  }));
  returnResponse();
});

___SERVER_PERMISSIONS___

[
  {
    "instance": {
      "key": {
        "publicId": "read_request",
        "versionId": "1"
      },
      "param": [
        {
          "key": "requestAccess",
          "value": {
            "type": 1,
            "string": "any"
          }
        },
        {
          "key": "headerAccess",
          "value": {
            "type": 1,
            "string": "any"
          }
        },
        {
          "key": "queryParameterAccess",
          "value": {
            "type": 1,
            "string": "any"
          }
        }
      ]
    },
    "clientAnnotations": {
      "isEditedByUser": true
    },
    "isRequired": true
  },
  {
    "instance": {
      "key": {
        "publicId": "access_response",
        "versionId": "1"
      },
      "param": [
        {
          "key": "writeResponseHeadersAllowed",
          "value": {
            "type": 8,
            "boolean": true
          }
        },
        {
          "key": "writeResponseBodyAllowed",
          "value": {
            "type": 8,
            "boolean": true
          }
        },
        {
          "key": "writeResponseStatusAllowed",
          "value": {
            "type": 8,
            "boolean": true
          }
        }
      ]
    },
    "clientAnnotations": {
      "isEditedByUser": true
    },
    "isRequired": true
  },
  {
    "instance": {
      "key": {
        "publicId": "return_response",
        "versionId": "1"
      },
      "param": []
    },
    "isRequired": true
  },
  {
    "instance": {
      "key": {
        "publicId": "run_container",
        "versionId": "1"
      },
      "param": []
    },
    "isRequired": true
  }
]

___TESTS___

scenarios: []

___NOTES___

Dedicated HubSpot Workflow Ingest Client for Server-Side GTM.
- Uses getRequestQueryString instead of getQueryValue to ensure 100% compliance with sGTM Sandboxed JS.
- Purpose-built to ingest HTTP POST webhooks from HubSpot Workflow Automation actions.
- Normalizes customer information (email, phone, address) and ad click IDs (gclid, fbclid, fbc, fbp, ttclid, msclkid).
- Synthesizes Meta CAPI compliant fbc from raw fbclid.
- Automatically maps CRM events to standard ad events (e.g. Closed Won -> Purchase, SQL -> QualifiedLead).
- Emits clean Event Data objects into runContainer() for Meta CAPI, Google Ads, GA4, and TikTok tags.
