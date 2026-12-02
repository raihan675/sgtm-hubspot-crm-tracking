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
        "defaultValue": false,
        "help": "Optional: When enabled, maps Closed Won deals to 'Purchase', Qualified Leads/SQLs to 'QualifiedLead', and Demo/Meeting bookings to 'Schedule'. Leave unchecked to preserve exact raw event_name/event_type values."
      },
      {
        "type": "CHECKBOX",
        "name": "synthesizeFbc",
        "checkboxText": "Convert raw fbclid into Meta _fbc format (fb.1.<timestamp>.<fbclid>)",
        "defaultValue": true,
        "help": "When enabled, automatically formats raw fbclid into Meta's required fbc format whenever _fbc is not provided."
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
const Object = require('Object');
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

// Helper: Normalize identifier ONLY for internal comparison (never mutates output values)
function normalizeForCheck(str) {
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

// Helper: Get exact raw value from flat or nested sources without converting type or casing
function getParam(primaryKey, nestedObjName, nestedKey) {
  if (payload[primaryKey] !== undefined && payload[primaryKey] !== null && payload[primaryKey] !== '') {
    return payload[primaryKey];
  }
  if (nestedObjName && payload[nestedObjName] && payload[nestedObjName][nestedKey] !== undefined) {
    const val = payload[nestedObjName][nestedKey];
    if (val !== null && val !== '') {
      return val;
    }
  }
  return '';
}

// Step 6: Extract Core Identifiers & Properties (exact raw values)
const eventType = getParam('event_type', '', '') || 'crm_event';
const crmPlatform = getParam('crm_platform', '', '') || 'hubspot';
const objectType = getParam('object_type', 'object', 'objectType') || 'contact';
const objectId = getParam('object_id', 'object', 'objectId') || getParam('hs_object_id', '', '');
const propertyName = getParam('property_name', '', '');
const leadStatus = getParam('lead_status', 'status_details', 'new_status') || getParam('hs_lead_status', '', '');
const lifecycleStage = getParam('lifecycle_stage', 'status_details', 'new_status') || getParam('lifecyclestage', '', '');
const createDate = getParam('create_date', '', '') || getParam('createdate', '', '');
const dealStage = getParam('deal_stage', 'deal_data', 'deal_stage') || getParam('dealstage', '', '');
const dealName = getParam('deal_name', 'deal_data', 'deal_name') || getParam('dealname', '', '');
const pipelineId = getParam('pipeline_id', 'deal_data', 'pipeline_id') || getParam('pipeline', '', '');
const rawAmount = getParam('amount', 'deal_data', 'amount');
const currency = getParam('currency', 'deal_data', 'currency') || data.defaultCurrency || 'USD';

// Step 7: Filter Unqualified / Negative Events if configured
const sEventType = normalizeForCheck(eventType);
const sLeadStatus = normalizeForCheck(leadStatus);
const sLifecycleStage = normalizeForCheck(lifecycleStage);
const sDealStage = normalizeForCheck(dealStage);

if (data.enableUnqualifiedEvents === false) {
  if (sLeadStatus === 'unqualified' || sLeadStatus === 'bad_timing' || sDealStage === 'closed_lost' || sDealStage === 'closedlost') {
    setResponseStatus(200);
    setResponseHeader('Content-Type', 'application/json');
    setResponseBody(JSON.stringify({ status: 'ignored', reason: 'Disqualified / Negative event filtered out by configuration' }));
    returnResponse();
    return;
  }
}

// Step 8: Determine Event Name (exact raw value by default; optional ad-platform mapping if explicitly enabled)
const rawEventName = getParam('event_name', '', '');
const exactEventName = rawEventName ? makeString(rawEventName) : makeString(eventType);
const isDeal = (normalizeForCheck(objectType) === 'deal') || (sEventType === 'deal_stage_change') || (dealStage !== '');

let finalEventName = exactEventName;
if (data.mapToStandardAdEvents === true) {
  if (sEventType === 'deal_stage_change' || isDeal) {
    if (sDealStage === 'closed_won' || sDealStage === 'closedwon') {
      finalEventName = 'Purchase';
    } else if (sDealStage === 'appointment_scheduled' || sDealStage === 'appointmentscheduled') {
      finalEventName = 'Schedule';
    } else if (sDealStage === 'contract_sent' || sDealStage === 'contractsent') {
      finalEventName = 'InitiateCheckout';
    }
  } else if (sEventType === 'lifecycle_stage_change') {
    if (sLifecycleStage === 'salesqualifiedlead' || sLifecycleStage === 'sql') {
      finalEventName = 'QualifiedLead';
    } else if (sLifecycleStage === 'customer') {
      finalEventName = 'Purchase';
    } else if (sLifecycleStage === 'lead') {
      finalEventName = 'Lead';
    }
  } else if (sLeadStatus === 'qualified' || sLeadStatus === 'open_deal') {
    finalEventName = 'QualifiedLead';
  } else if (sLeadStatus === 'closed_deal_won') {
    finalEventName = 'Purchase';
  } else if (sLeadStatus === 'in_progress') {
    finalEventName = 'Contact';
  } else if (sLifecycleStage === 'salesqualifiedlead' || sLifecycleStage === 'sql') {
    finalEventName = 'QualifiedLead';
  } else if (sLifecycleStage === 'customer') {
    finalEventName = 'Purchase';
  } else if (sLifecycleStage === 'lead') {
    finalEventName = 'Lead';
  }
}

// Step 9: Timestamps & Event ID
const currentMillis = getTimestampMillis();
const eventTimeSec = (currentMillis - (currentMillis % 1000)) / 1000;
const idObjPart = objectId !== '' ? makeString(objectId) : '0';
const uniqueEventId = 'hs_' + makeString(objectType) + '_' + idObjPart + '_' + normalizeForCheck(exactEventName) + '_' + eventTimeSec;

// Step 10: Extract Customer Data (user_data) - exact raw values, no case/format mutation
const emailRaw = getParam('email', 'customer_data', 'email');
const phoneRaw = getParam('phone', 'customer_data', 'phone') || getParam('mobilephone', 'customer_data', 'mobilephone');
const firstName = getParam('firstname', 'customer_data', 'firstname');
const lastName = getParam('lastname', 'customer_data', 'lastname');
const city = getParam('city', 'customer_data', 'city');
const state = getParam('state', 'customer_data', 'state');
const zip = getParam('zip', 'customer_data', 'zip');
const country = getParam('country', 'customer_data', 'country');

const userData = {};
if (objectId !== '') userData.external_id = objectId;
if (emailRaw !== '') userData.email_address = emailRaw;
if (phoneRaw !== '') userData.phone_number = phoneRaw;
if (firstName !== '') userData.first_name = firstName;
if (lastName !== '') userData.last_name = lastName;

const address = {};
if (city !== '') address.city = city;
if (state !== '') address.region = state;
if (zip !== '') address.postal_code = zip;
if (country !== '') address.country = country;
if (city !== '' || state !== '' || zip !== '' || country !== '') {
  userData.address = address;
}

// Step 11: Attribution Data Organization (exact raw values + Meta _fbc formatting when enabled)
const gclid = getParam('gclid', 'attribution_data', 'gclid');
const gbraid = getParam('gbraid', 'attribution_data', 'gbraid');
const wbraid = getParam('wbraid', 'attribution_data', 'wbraid');
const fbclid = getParam('fbclid', 'attribution_data', 'fbclid');
let fbc = getParam('fbc', 'attribution_data', 'fbc');
const fbp = getParam('fbp', 'attribution_data', 'fbp');
const ttclid = getParam('ttclid', 'attribution_data', 'ttclid');
const msclkid = getParam('msclkid', 'attribution_data', 'msclkid');
const liFatId = getParam('li_fat_id', 'attribution_data', 'li_fat_id');
const clientId = getParam('client_id', 'attribution_data', 'client_id');
const sessionId = getParam('session_id', 'attribution_data', 'session_id') || getParam('ga_session_id', '', '');
const utmSource = getParam('utm_source', 'attribution_data', 'utm_source');
const utmMedium = getParam('utm_medium', 'attribution_data', 'utm_medium');
const utmCampaign = getParam('utm_campaign', 'attribution_data', 'utm_campaign');
const utmTerm = getParam('utm_term', 'attribution_data', 'utm_term');
const utmContent = getParam('utm_content', 'attribution_data', 'utm_content');
const originalSource = getParam('original_source', 'attribution_data', 'original_traffic_source');
const landingPageUrl = getParam('first_page_seen', 'attribution_data', 'landing_page_url');
const referrerUrl = getParam('last_page_seen', 'attribution_data', 'referrer_url');

// Meta CAPI _fbc Synthesis (fb.1.<timestamp_ms>.<fbclid>)
if (!fbc && fbclid && data.synthesizeFbc !== false) {
  fbc = 'fb.1.' + currentMillis + '.' + makeString(fbclid);
}
if (fbc !== '') userData.fbc = fbc;
if (fbp !== '') userData.fbp = fbp;

// Helper: Add to attribution object
const attributionData = {};
function addAttr(k, v) {
  if (data.omitEmptyParams !== false) {
    if (v !== undefined && v !== null && v !== '') attributionData[k] = v;
  } else {
    attributionData[k] = (v !== undefined && v !== null) ? v : '';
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
addAttr('session_id', sessionId);
addAttr('utm_source', utmSource);
addAttr('utm_medium', utmMedium);
addAttr('utm_campaign', utmCampaign);
addAttr('utm_term', utmTerm);
addAttr('utm_content', utmContent);
addAttr('original_traffic_source', originalSource);
addAttr('landing_page_url', landingPageUrl);
addAttr('referrer_url', referrerUrl);

// Step 12: Collect Any Extra / Custom Top-Level Keys Verbatim
const knownFlatKeys = {
  event_type: true, event_name: true, crm_platform: true, object_type: true,
  object_id: true, hs_object_id: true, property_name: true,
  lead_status: true, hs_lead_status: true, lifecycle_stage: true, lifecyclestage: true,
  create_date: true, createdate: true,
  deal_stage: true, dealstage: true, deal_name: true, dealname: true,
  pipeline_id: true, pipeline: true, amount: true, currency: true,
  email: true, phone: true, mobilephone: true, firstname: true, lastname: true,
  city: true, state: true, zip: true, country: true,
  gclid: true, gbraid: true, wbraid: true, fbclid: true, fbc: true, fbp: true,
  ttclid: true, msclkid: true, li_fat_id: true, client_id: true, session_id: true, ga_session_id: true,
  utm_source: true, utm_medium: true, utm_campaign: true, utm_term: true, utm_content: true,
  original_source: true, first_page_seen: true, last_page_seen: true
};

const customData = {};
let hasCustomData = false;
const payloadKeys = Object.keys(payload);
for (let i = 0; i < payloadKeys.length; i++) {
  const k = payloadKeys[i];
  if (!knownFlatKeys[k]) {
    const v = payload[k];
    if (data.omitEmptyParams !== false) {
      if (v !== undefined && v !== null && v !== '') {
        customData[k] = v;
        hasCustomData = true;
      }
    } else {
      customData[k] = (v !== undefined && v !== null) ? v : '';
      hasCustomData = true;
    }
  }
}

// Step 13: Build Standardized Event Data Object (Exact Values Preserved)
const eventData = {
  event_name: finalEventName,
  event_type: eventType,
  event_id: uniqueEventId,
  event_time: eventTimeSec,
  event_source: 'crm',
  action_source: 'system_generated',
  crm_platform: crmPlatform,
  crm_object_type: objectType,
  crm_object_id: objectId !== '' ? objectId : '0',
  user_data: userData,
  attribution_data: attributionData
};

if (propertyName !== '') eventData.property_name = propertyName;
if (leadStatus !== '') eventData.lead_status = leadStatus;
if (lifecycleStage !== '') eventData.lifecycle_stage = lifecycleStage;
if (createDate !== '') eventData.create_date = createDate;
if (clientId !== '') eventData.client_id = clientId;
if (sessionId !== '') eventData.ga_session_id = sessionId;
if (gclid !== '') eventData.gclid = gclid;
if (fbclid !== '') eventData.fbclid = fbclid;
if (fbc !== '') eventData.fbc = fbc;
if (fbp !== '') eventData.fbp = fbp;
if (ttclid !== '') eventData.ttclid = ttclid;
if (msclkid !== '') eventData.msclkid = msclkid;
if (originalSource !== '') eventData.original_source = originalSource;
if (landingPageUrl !== '') eventData.page_location = landingPageUrl;
if (referrerUrl !== '') eventData.page_referrer = referrerUrl;
if (hasCustomData) eventData.custom_data = customData;

if (isDeal || rawAmount !== '' || dealName !== '' || pipelineId !== '') {
  if (rawAmount !== '') eventData.value = rawAmount;
  eventData.currency = currency;
  if (objectId !== '') eventData.transaction_id = objectId;
  eventData.deal_data = {
    deal_id: objectId !== '' ? objectId : '0',
    deal_name: dealName,
    pipeline_id: pipelineId,
    deal_stage: dealStage,
    amount: rawAmount,
    currency: currency
  };
}

// Step 14: Dispatch into Server GTM Event Processing Pipeline
runContainer(eventData, () => {
  setResponseStatus(200);
  setResponseHeader('Content-Type', 'application/json');
  setResponseBody(JSON.stringify({
    status: 'success',
    event_name: finalEventName,
    event_type: eventType,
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
