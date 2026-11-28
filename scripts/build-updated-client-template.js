const fs = require('fs');
const path = require('path');

const repoDir = 'C:/Users/Webanalyticspro BD/sgtm-hubspot-crm-tracking';
const templatePath = path.join(repoDir, 'templates/hubspot-crm-ingest-client.tpl');
let originalContent = fs.readFileSync(templatePath, 'utf8');
if (originalContent.charCodeAt(0) === 0xFEFF) {
  originalContent = originalContent.slice(1);
}

function getSections(text) {
  const lines = text.split(/\r?\n/);
  let currentHeader = null;
  let currentLines = [];
  const sections = {};

  for (const line of lines) {
    const match = line.match(/^___([A-Z_]+)___/);
    if (match) {
      if (currentHeader) {
        sections[currentHeader] = currentLines.join('\n').trim();
      }
      currentHeader = match[1];
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }
  if (currentHeader) {
    sections[currentHeader] = currentLines.join('\n').trim();
  }
  return sections;
}

const sections = getSections(originalContent);

// 1. INFO
const info = JSON.parse(sections.INFO);
info.description = 'Enterprise-grade HubSpot CRM ingestion client for Server-Side GTM. Transforms HubSpot App Webhooks and Workflow Webhooks into high-fidelity event data payloads with multi-platform ad attribution, granular section toggles, and zero DOM scraping.';
sections.INFO = JSON.stringify(info, null, 2);

// 2. TEMPLATE_PARAMETERS
const newParams = [
  {
    "type": "GROUP",
    "name": "basicSettings",
    "displayName": "Connection Settings",
    "subParams": [
      {
        "type": "TEXT",
        "name": "webhookPath",
        "displayName": "Webhook Request Path",
        "defaultValue": "/hubspot-webhook",
        "simpleValueType": true,
        "help": "The path on your sGTM server that HubSpot webhooks are sent to (e.g. /hubspot-webhook)."
      },
      {
        "type": "TEXT",
        "name": "hubspotToken",
        "displayName": "HubSpot Service Key / Access Token",
        "simpleValueType": true,
        "help": "Your Static Auth Service Key or Bearer Token from HubSpot used to enrich contact and deal properties."
      },
      {
        "type": "TEXT",
        "name": "defaultCurrency",
        "displayName": "Default Currency Code",
        "defaultValue": "USD",
        "simpleValueType": true,
        "help": "3-letter ISO currency code (e.g. USD, EUR, GBP) to use when an event does not have an explicit currency."
      }
    ]
  },
  {
    "type": "GROUP",
    "name": "eventToggles",
    "displayName": "Event Category Toggles",
    "subParams": [
      {
        "type": "CHECKBOX",
        "name": "enableLifecycleEvents",
        "checkboxText": "Enable Lifecycle Stage Events (lifecycle_*)",
        "defaultValue": true,
        "help": "When enabled, fires events when contact lifecycle stage changes (e.g. MQL, SQL, Opportunity, Customer)."
      },
      {
        "type": "CHECKBOX",
        "name": "enableLeadStatusEvents",
        "checkboxText": "Enable Lead Status Events (lead_status_*)",
        "defaultValue": true,
        "help": "When enabled, fires events when sales lead status changes (e.g. Connected, In Progress, Open Deal)."
      },
      {
        "type": "CHECKBOX",
        "name": "enableDealEvents",
        "checkboxText": "Enable Deal Pipeline Events (deal_*)",
        "defaultValue": true,
        "help": "When enabled, fires events when deal stages change (e.g. Closed Won, Qualified, Contract Sent)."
      },
      {
        "type": "CHECKBOX",
        "name": "enableUnqualifiedEvents",
        "checkboxText": "Dispatch Negative / Unqualified Events",
        "defaultValue": true,
        "help": "If unchecked, drops events for UNQUALIFIED and closedlost to prevent sending negative signals to optimization tags."
      }
    ]
  },
  {
    "type": "GROUP",
    "name": "payloadStructureSettings",
    "displayName": "Event Payload Structure & Sections",
    "subParams": [
      {
        "type": "CHECKBOX",
        "name": "omitEmptyProperties",
        "checkboxText": "Omit Empty / Unset Properties (Clean Debug View)",
        "defaultValue": true,
        "help": "Hides empty string, null, and undefined values across all event payload objects so only populated data appears in Event Data."
      },
      {
        "type": "CHECKBOX",
        "name": "includeEventObject",
        "checkboxText": "Include Event Metadata Object (event)",
        "defaultValue": true,
        "help": "Includes the structured 'event' object containing event_id, event_name, event_type, event_time, object_type, and object_id."
      },
      {
        "type": "CHECKBOX",
        "name": "includeConversionData",
        "checkboxText": "Include Conversion Data (conversion_data)",
        "defaultValue": true,
        "help": "Includes the structured 'conversion_data' object containing conversion_name, value, currency, and transaction_id."
      },
      {
        "type": "CHECKBOX",
        "name": "includeUserData",
        "checkboxText": "Include User Data (user_data)",
        "defaultValue": true,
        "help": "Includes the structured 'user_data' object with normalized customer identity fields (email, phone, name, address, external_id)."
      },
      {
        "type": "CHECKBOX",
        "name": "includeAttributionData",
        "checkboxText": "Include Attribution Data (attribution_data)",
        "defaultValue": true,
        "help": "Includes the structured 'attribution_data' object with click identifiers, ad cookies, and UTM parameters."
      },
      {
        "type": "CHECKBOX",
        "name": "includeCrmData",
        "checkboxText": "Include CRM Details (crm_data)",
        "defaultValue": true,
        "help": "Includes the structured 'crm_data' object containing portal_id, contact_id, deal_id, lifecycle_stage, lead_status, pipeline, etc."
      },
      {
        "type": "CHECKBOX",
        "name": "includeChangeData",
        "checkboxText": "Include Change Mutation Data (change_data)",
        "defaultValue": true,
        "help": "Includes the structured 'change_data' object containing property_name, previous_value, current_value, and change timestamp."
      },
      {
        "type": "CHECKBOX",
        "name": "includeConsentData",
        "checkboxText": "Include Privacy & Consent Data (consent_data)",
        "defaultValue": true,
        "help": "Includes Google Consent Mode v2 and privacy signals (ad_storage, ad_user_data, ad_personalization, analytics_storage)."
      },
      {
        "type": "CHECKBOX",
        "name": "includeMetadata",
        "checkboxText": "Include Integration Lineage Metadata (metadata)",
        "defaultValue": true,
        "help": "Includes ingestion telemetry (source_system, integration_type, environment, event_version, partner_agent)."
      }
    ]
  },
  {
    "type": "GROUP",
    "name": "attributionSettings",
    "displayName": "Advertising Platforms & Attribution Settings",
    "subParams": [
      {
        "type": "CHECKBOX",
        "name": "omitEmptyParams",
        "checkboxText": "Omit Empty Attribution Parameters (Clean Debug View)",
        "defaultValue": true,
        "help": "Hides empty click IDs and UTM keys from Event Data so only populated attribution signals are shown."
      },
      {
        "type": "CHECKBOX",
        "name": "enableMetaAds",
        "checkboxText": "Meta / Facebook (fbclid, fbc, fbp, lead_id)",
        "defaultValue": true,
        "help": "Capture Meta click IDs, browser cookies, and lead IDs for Meta Conversions API (CAPI)."
      },
      {
        "type": "CHECKBOX",
        "name": "enableGoogleAds",
        "checkboxText": "Google Ads (gclid, gbraid, wbraid, dclid, client_id, session_id)",
        "defaultValue": true,
        "help": "Capture Google click identifiers for Google Ads Offline Conversions and GA4."
      },
      {
        "type": "CHECKBOX",
        "name": "enableChatGptAds",
        "checkboxText": "ChatGPT Ads (hs_chatgpt_click_id)",
        "defaultValue": true,
        "help": "Capture ChatGPT / OpenAI click identifiers."
      },
      {
        "type": "CHECKBOX",
        "name": "enableUtmParams",
        "checkboxText": "UTM Campaign Tracking (source, medium, campaign, term, content)",
        "defaultValue": true,
        "help": "Capture standard UTM campaign tracking parameters."
      },
      {
        "type": "CHECKBOX",
        "name": "enableTrafficSources",
        "checkboxText": "HubSpot Analytics & Web Traffic (source, drill-downs, landing_page, referrer)",
        "defaultValue": true,
        "help": "Capture HubSpot original traffic source, drill-downs, landing page, and referring URLs."
      },
      {
        "type": "CHECKBOX",
        "name": "enableTikTokAds",
        "checkboxText": "TikTok Ads (ttclid, ttp)",
        "defaultValue": false,
        "help": "Capture TikTok click identifiers."
      },
      {
        "type": "CHECKBOX",
        "name": "enableLinkedInAds",
        "checkboxText": "LinkedIn Ads (li_fat_id, li_giant)",
        "defaultValue": false,
        "help": "Capture LinkedIn click identifiers."
      },
      {
        "type": "CHECKBOX",
        "name": "enableBingAds",
        "checkboxText": "Microsoft / Bing Ads (msclkid)",
        "defaultValue": false,
        "help": "Capture Microsoft Bing click identifiers."
      },
      {
        "type": "CHECKBOX",
        "name": "enablePinterestAds",
        "checkboxText": "Pinterest Ads (epik)",
        "defaultValue": false,
        "help": "Capture Pinterest click identifiers."
      },
      {
        "type": "CHECKBOX",
        "name": "enableSnapchatAds",
        "checkboxText": "Snapchat Ads (sc_click_id)",
        "defaultValue": false,
        "help": "Capture Snapchat click identifiers."
      },
      {
        "type": "CHECKBOX",
        "name": "enableTwitterAds",
        "checkboxText": "Twitter / X Ads (twclid)",
        "defaultValue": false,
        "help": "Capture Twitter/X click identifiers."
      },
      {
        "type": "CHECKBOX",
        "name": "enableRedditAds",
        "checkboxText": "Reddit Ads (rdt_cid)",
        "defaultValue": false,
        "help": "Capture Reddit click identifiers."
      }
    ]
  }
];

sections.TEMPLATE_PARAMETERS = JSON.stringify(newParams, null, 2);

// 3. SANDBOXED_JS_FOR_SERVER
const sandboxedJs = `const getRequestPath = require('getRequestPath');
const getRequestMethod = require('getRequestMethod');
const getRequestBody = require('getRequestBody');
const setResponseStatus = require('setResponseStatus');
const setResponseBody = require('setResponseBody');
const setResponseHeader = require('setResponseHeader');
const returnResponse = require('returnResponse');
const runContainer = require('runContainer');
const sendHttpRequest = require('sendHttpRequest');
const claimRequest = require('claimRequest');
const JSON = require('JSON');
const getTimestampMillis = require('getTimestampMillis');
const Math = require('Math');

const expectedPath = data.webhookPath || '/hubspot-webhook';
const token = data.hubspotToken;
const fallbackCurrency = data.defaultCurrency || 'USD';
const requestPath = getRequestPath();

// Category Toggles
const enableLifecycle = data.enableLifecycleEvents !== false;
const enableLeadStatus = data.enableLeadStatusEvents !== false;
const enableDeals = data.enableDealEvents !== false;
const enableUnqualified = data.enableUnqualifiedEvents !== false;

// Payload Structure & Section Toggles
const omitEmptyProperties = data.omitEmptyProperties !== false;
const includeEventObject = data.includeEventObject !== false;
const includeConversionData = data.includeConversionData !== false;
const includeUserData = data.includeUserData !== false;
const includeAttributionData = data.includeAttributionData !== false;
const includeCrmData = data.includeCrmData !== false;
const includeChangeData = data.includeChangeData !== false;
const includeConsentData = data.includeConsentData !== false;
const includeMetadata = data.includeMetadata !== false;

// Ad Attribution & Tracking Toggles
const enableGoogleAds = data.enableGoogleAds !== false;
const enableMetaAds = data.enableMetaAds !== false;
const enableChatGptAds = data.enableChatGptAds !== false;
const enableTikTokAds = data.enableTikTokAds === true;
const enableLinkedInAds = data.enableLinkedInAds === true;
const enableBingAds = data.enableBingAds === true;
const enableRedditAds = data.enableRedditAds === true;
const enableTwitterAds = data.enableTwitterAds === true;
const enablePinterestAds = data.enablePinterestAds === true;
const enableSnapchatAds = data.enableSnapchatAds === true;
const enableUtmParams = data.enableUtmParams !== false;
const enableTrafficSources = data.enableTrafficSources !== false;
const omitEmptyParams = data.omitEmptyParams !== false;

if (requestPath !== expectedPath) {
  return;
}

if (getRequestMethod() !== 'POST') {
  setResponseStatus(405);
  setResponseHeader('Content-Type', 'application/json');
  setResponseBody(JSON.stringify({ error: 'Method Not Allowed' }));
  returnResponse();
  return;
}

claimRequest();

let rawBody = getRequestBody();
if (!rawBody) {
  setResponseStatus(400);
  setResponseHeader('Content-Type', 'application/json');
  setResponseBody(JSON.stringify({ error: 'Empty payload' }));
  returnResponse();
  return;
}

let eventsParsed = JSON.parse(rawBody);
if (!eventsParsed) {
  setResponseStatus(400);
  setResponseHeader('Content-Type', 'application/json');
  setResponseBody(JSON.stringify({ error: 'Invalid JSON payload' }));
  returnResponse();
  return;
}

// Support both Array (App Webhook) and Object (Single Workflow Webhook)
let events = [];
if (eventsParsed.length !== undefined && typeof eventsParsed.length === 'number') {
  events = eventsParsed;
} else if (eventsParsed.subscriptionType || eventsParsed.objectId || eventsParsed.portalId) {
  events = [eventsParsed];
} else if (eventsParsed.properties || eventsParsed.fields || eventsParsed.contactId || eventsParsed.dealId) {
  const wfObjId = eventsParsed.objectId || eventsParsed.contactId || eventsParsed.dealId || eventsParsed.hs_object_id || '';
  const wfPropName = eventsParsed.propertyName || eventsParsed.property_name || (eventsParsed.dealId ? 'dealstage' : 'lifecyclestage');
  const wfPropVal = eventsParsed.propertyValue || eventsParsed.property_value || (eventsParsed.properties ? (eventsParsed.properties[wfPropName] || '') : '');
  const wfOccurredAt = eventsParsed.occurredAt || eventsParsed.occurred_at || getTimestampMillis();

  events = [{
    subscriptionType: eventsParsed.dealId ? 'deal.propertyChange' : 'contact.propertyChange',
    objectId: wfObjId,
    propertyName: wfPropName,
    propertyValue: wfPropVal,
    occurredAt: wfOccurredAt,
    portalId: eventsParsed.portalId || eventsParsed.portal_id || ''
  }];
} else {
  setResponseStatus(400);
  setResponseHeader('Content-Type', 'application/json');
  setResponseBody(JSON.stringify({ error: 'Unrecognized webhook format' }));
  returnResponse();
  return;
}

if (events.length === 0) {
  setResponseStatus(200);
  setResponseHeader('Content-Type', 'application/json');
  setResponseBody(JSON.stringify({ success: true, count: 0 }));
  returnResponse();
  return;
}

let remainingEvents = events.length;

function checkDone() {
  remainingEvents--;
  if (remainingEvents <= 0) {
    setResponseStatus(200);
    setResponseHeader('Content-Type', 'application/json');
    setResponseBody(JSON.stringify({ success: true, count: events.length }));
    returnResponse();
  }
}

for (let i = 0; i < events.length; i++) {
  const evt = events[i];
  const objectId = evt.objectId;
  const propertyName = evt.propertyName;
  const propertyValue = evt.propertyValue;
  const occurredAtMs = evt.occurredAt ? (evt.occurredAt - 0) : getTimestampMillis();
  const eventTimeSec = Math.floor(occurredAtMs / 1000);

  if (!objectId) {
    checkDone();
    continue;
  }

  const isDeal = (evt.objectTypeId === '0-3') || (evt.subscriptionType && evt.subscriptionType.indexOf('deal') !== -1);
  const isContact = (evt.objectTypeId === '0-1') || (evt.subscriptionType && evt.subscriptionType.indexOf('contact') !== -1);

  if (isContact) {
    enrichAndDispatchContact(evt, objectId, propertyName, propertyValue, eventTimeSec, occurredAtMs, checkDone);
  } else if (isDeal) {
    enrichAndDispatchDeal(evt, objectId, propertyName, propertyValue, eventTimeSec, occurredAtMs, checkDone);
  } else {
    enrichAndDispatchContact(evt, objectId, propertyName, propertyValue, eventTimeSec, occurredAtMs, checkDone);
  }
}

function extractUrlParam(urlStr, param) {
  if (!urlStr || typeof urlStr !== 'string') return '';
  const qIndex = urlStr.indexOf('?');
  if (qIndex === -1) return '';
  const queryString = urlStr.substring(qIndex + 1);
  const pairs = queryString.split('&');
  for (let i = 0; i < pairs.length; i++) {
    const pair = pairs[i].split('=');
    if (pair[0] === param) {
      return pair[1] ? pair[1] : '';
    }
  }
  return '';
}

function parseNumber(val) {
  if (typeof val === 'number') return val;
  if (!val || typeof val !== 'string') return 0;
  let result = '';
  const allowed = '0123456789.-';
  for (let i = 0; i < val.length; i++) {
    const char = val.charAt(i);
    if (allowed.indexOf(char) !== -1) {
      result += char;
    }
  }
  const num = result ? (result - 0) : 0;
  return (num || num === 0) ? num : 0;
}

function addCleanProp(target, key, val) {
  if (omitEmptyProperties) {
    if (val !== '' && val !== null && val !== undefined) {
      target[key] = val;
    }
  } else {
    target[key] = (val !== undefined && val !== null) ? val : '';
  }
}

function getRequestedPropertyList() {
  const list = [
    'email', 'firstname', 'lastname', 'phone', 'mobilephone',
    'address', 'city', 'state', 'zip', 'country', 'ip_country', 'ip_country_code',
    'associatedcompanyid', 'hs_object_id', 'createdate',
    'lifecyclestage', 'hs_lead_status',
    'num_associated_deals', 'num_conversion_events', 'num_unique_conversion_events',
    'first_conversion_date', 'first_conversion_event_name',
    'recent_conversion_date', 'recent_conversion_event_name',
    'engagements_last_meeting_booked',
    'recent_deal_amount', 'total_revenue', 'hs_analytics_revenue',
    'hubspot_owner_id', 'days_to_close', 'closedate',
    'hs_v2_date_entered_lead', 'hs_v2_date_entered_salesqualifiedlead',
    'hs_v2_date_entered_opportunity', 'hs_v2_date_entered_customer',
    'original_ga4_client_id'
  ];

  if (enableGoogleAds) {
    list.push('hs_google_click_id', 'google_click_id', 'gclid', 'first_touch_gclid', 'last_touch_gclid', 'gbraid', 'wbraid', 'dclid');
  }
  if (enableMetaAds) {
    list.push('hs_facebook_click_id', 'first_touch_fbclid', 'fbclid', 'fbc', 'fbp',
              'hs_facebook_ad_lead_id', 'hs_lead_id', 'facebook_lead_id', 'lead_id', 'fb_lead_id', 'meta_lead_id');
  }
  if (enableChatGptAds) {
    list.push('hs_chatgpt_click_id', 'chatgpt_click_id', 'oai_click_id');
  }
  if (enableTikTokAds) {
    list.push('hs_tiktok_click_id', 'tiktok_click_id', 'ttclid', 'ttp', 'hs_ttp');
  }
  if (enableLinkedInAds) {
    list.push('hs_linkedin_click_id', 'linkedin_click_id', 'li_fat_id', 'li_giant');
  }
  if (enableBingAds) {
    list.push('hs_bing_click_id', 'bing_click_id', 'msclkid');
  }
  if (enableRedditAds) {
    list.push('hs_reddit_click_id', 'reddit_click_id', 'rdt_cid');
  }
  if (enableTwitterAds) {
    list.push('hs_twitter_click_id', 'twitter_click_id', 'twclid');
  }
  if (enablePinterestAds) {
    list.push('hs_pinterest_click_id', 'pinterest_click_id', 'epik');
  }
  if (enableSnapchatAds) {
    list.push('hs_snapchat_click_id', 'snapchat_click_id', 'sc_clid', 'sc_click_id');
  }
  if (enableUtmParams) {
    list.push('utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
              'first_touch_utm_source', 'first_touch_utm_medium', 'first_touch_utm_campaign');
  }
  if (enableTrafficSources || enableGoogleAds || enableMetaAds || enableChatGptAds || enableTikTokAds || enableLinkedInAds || enableBingAds || enableRedditAds) {
    list.push('hs_analytics_source', 'hs_analytics_source_data_1', 'hs_analytics_source_data_2',
              'hs_analytics_first_url', 'hs_analytics_last_url', 'hs_analytics_first_referrer', 'hs_analytics_last_referrer');
  }
  return list;
}

function buildAttributionObject(props, occurredAt, eventData) {
  const attr = {};

  function addParam(key, val) {
    if (omitEmptyProperties || omitEmptyParams) {
      if (val !== '' && val !== null && val !== undefined) {
        attr[key] = val;
      }
    } else {
      attr[key] = (val !== undefined && val !== null) ? val : '';
    }
  }

  // 1. Meta / Facebook Ads
  if (enableMetaAds) {
    let rawFbc = props.fbc || '';
    let rawFbp = props.fbp || '';
    let fbclidVal = props.hs_facebook_click_id || props.first_touch_fbclid || props.fbclid || '';
    let leadIdVal = props.hs_facebook_ad_lead_id || props.hs_lead_id || props.facebook_lead_id || props.lead_id || props.fb_lead_id || props.meta_lead_id || '';
    if (!fbclidVal && props.hs_analytics_last_url) {
      fbclidVal = extractUrlParam(props.hs_analytics_last_url, 'fbclid');
    }
    if (!fbclidVal && props.hs_analytics_first_url) {
      fbclidVal = extractUrlParam(props.hs_analytics_first_url, 'fbclid');
    }

    let finalFbc = '';
    if (rawFbc && rawFbc.indexOf('fb.') === 0) {
      finalFbc = rawFbc;
      if (!fbclidVal) {
        const parts = rawFbc.split('.');
        if (parts.length >= 4) {
          const prefixLen = parts[0].length + 1 + parts[1].length + 1 + parts[2].length + 1;
          fbclidVal = rawFbc.substring(prefixLen);
        }
      }
    } else if (rawFbc && rawFbc.indexOf('fb.') !== 0) {
      if (!fbclidVal) {
        fbclidVal = rawFbc;
      }
    }

    if (fbclidVal && fbclidVal.indexOf('fb.') === 0) {
      if (!finalFbc) finalFbc = fbclidVal;
      const parts = fbclidVal.split('.');
      if (parts.length >= 4) {
        const prefixLen = parts[0].length + 1 + parts[1].length + 1 + parts[2].length + 1;
        fbclidVal = fbclidVal.substring(prefixLen);
      }
    }

    if (!finalFbc && fbclidVal) {
      let creationTimeMs = occurredAt;
      if (props.createdate) {
        const cdNum = parseNumber(props.createdate);
        if (cdNum > 1000000000000) {
          creationTimeMs = cdNum;
        } else if (cdNum > 0 && cdNum < 1000000000000) {
          creationTimeMs = cdNum * 1000;
        }
      }
      finalFbc = 'fb.1.' + creationTimeMs + '.' + fbclidVal;
    }

    let finalFbp = '';
    if (rawFbp) {
      const sFbp = '' + rawFbp;
      if (sFbp.indexOf('fb.') === 0) {
        finalFbp = sFbp;
      } else {
        let creationTimeMs = occurredAt;
        if (props.createdate) {
          const cdNum = parseNumber(props.createdate);
          if (cdNum > 1000000000000) {
            creationTimeMs = cdNum;
          } else if (cdNum > 0 && cdNum < 1000000000000) {
            creationTimeMs = cdNum * 1000;
          }
        }
        finalFbp = 'fb.1.' + creationTimeMs + '.' + sFbp;
      }
    }

    addParam('fbclid', fbclidVal);
    addParam('fbc', finalFbc);
    addParam('fbp', finalFbp);
    if (leadIdVal) {
      const sLeadId = '' + leadIdVal;
      addParam('lead_id', sLeadId);
      eventData.lead_id = sLeadId;
      if (!eventData.custom_data) eventData.custom_data = {};
      eventData.custom_data.lead_id = sLeadId;
    }
    if (fbclidVal) eventData.fbclid = fbclidVal;
    if (finalFbc) eventData.fbc = finalFbc;
    if (finalFbp) eventData.fbp = finalFbp;
  }

  // 2. Google Ads & Analytics
  if (enableGoogleAds) {
    let gclidVal = props.hs_google_click_id || props.gclid || props.google_click_id || props.last_touch_gclid || props.first_touch_gclid || '';
    if (!gclidVal && props.hs_analytics_last_url) {
      gclidVal = extractUrlParam(props.hs_analytics_last_url, 'gclid');
    }
    let gbraidVal = props.gbraid || extractUrlParam(props.hs_analytics_last_url, 'gbraid') || '';
    let wbraidVal = props.wbraid || extractUrlParam(props.hs_analytics_last_url, 'wbraid') || '';
    let dclidVal = props.dclid || extractUrlParam(props.hs_analytics_last_url, 'dclid') || '';
    let gaClientId = props.original_ga4_client_id || extractUrlParam(props.hs_analytics_last_url, 'client_id') || '';
    let gaSessionId = props.original_ga4_session_id || extractUrlParam(props.hs_analytics_last_url, 'session_id') || '';

    addParam('gclid', gclidVal);
    addParam('gbraid', gbraidVal);
    addParam('wbraid', wbraidVal);
    addParam('dclid', dclidVal);
    addParam('client_id', gaClientId);
    addParam('session_id', gaSessionId);

    if (gclidVal) eventData.gclid = gclidVal;
    if (gbraidVal) eventData.gbraid = gbraidVal;
    if (wbraidVal) eventData.wbraid = wbraidVal;
  }

  // 3. TikTok Ads
  if (enableTikTokAds) {
    let tiktokClickId = props.hs_tiktok_click_id || props.tiktok_click_id || props.ttclid || '';
    if (!tiktokClickId && props.hs_analytics_last_url) {
      tiktokClickId = extractUrlParam(props.hs_analytics_last_url, 'ttclid');
    }
    let ttpVal = props.ttp || props.hs_ttp || '';
    addParam('ttclid', tiktokClickId);
    addParam('ttp', ttpVal);
    if (tiktokClickId) eventData.tiktok_click_id = tiktokClickId;
  }

  // 4. LinkedIn Ads
  if (enableLinkedInAds) {
    let linkedinClickId = props.hs_linkedin_click_id || props.linkedin_click_id || props.li_fat_id || '';
    if (!linkedinClickId && props.hs_analytics_last_url) {
      linkedinClickId = extractUrlParam(props.hs_analytics_last_url, 'li_fat_id');
    }
    let liGiant = props.li_giant || extractUrlParam(props.hs_analytics_last_url, 'li_giant') || '';
    addParam('li_fat_id', linkedinClickId);
    addParam('li_giant', liGiant);
    if (linkedinClickId) eventData.linkedin_click_id = linkedinClickId;
  }

  // 5. Microsoft / Bing Ads
  if (enableBingAds) {
    let bingClickId = props.hs_bing_click_id || props.bing_click_id || props.msclkid || '';
    if (!bingClickId && props.hs_analytics_last_url) {
      bingClickId = extractUrlParam(props.hs_analytics_last_url, 'msclkid');
    }
    addParam('msclkid', bingClickId);
    if (bingClickId) eventData.bing_click_id = bingClickId;
  }

  // 6. Pinterest Ads
  if (enablePinterestAds) {
    let pinterestClickId = props.hs_pinterest_click_id || props.pinterest_click_id || props.epik || '';
    if (!pinterestClickId && props.hs_analytics_last_url) {
      pinterestClickId = extractUrlParam(props.hs_analytics_last_url, 'epik');
    }
    addParam('epik', pinterestClickId);
    if (pinterestClickId) eventData.pinterest_click_id = pinterestClickId;
  }

  // 7. Snapchat Ads
  if (enableSnapchatAds) {
    let snapchatClickId = props.hs_snapchat_click_id || props.snapchat_click_id || props.sc_clid || props.sc_click_id || '';
    if (!snapchatClickId && props.hs_analytics_last_url) {
      snapchatClickId = extractUrlParam(props.hs_analytics_last_url, 'sc_clid') || extractUrlParam(props.hs_analytics_last_url, 'sc_click_id');
    }
    addParam('sc_click_id', snapchatClickId);
    if (snapchatClickId) eventData.snapchat_click_id = snapchatClickId;
  }

  // 8. Twitter / X Ads
  if (enableTwitterAds) {
    let twitterClickId = props.hs_twitter_click_id || props.twitter_click_id || props.twclid || '';
    if (!twitterClickId && props.hs_analytics_last_url) {
      twitterClickId = extractUrlParam(props.hs_analytics_last_url, 'twclid');
    }
    addParam('twclid', twitterClickId);
    if (twitterClickId) eventData.twitter_click_id = twitterClickId;
  }

  // 9. Reddit Ads
  if (enableRedditAds) {
    let redditClickId = props.hs_reddit_click_id || props.reddit_click_id || props.rdt_cid || '';
    if (!redditClickId && props.hs_analytics_last_url) {
      redditClickId = extractUrlParam(props.hs_analytics_last_url, 'rdt_cid');
    }
    addParam('rdt_cid', redditClickId);
    if (redditClickId) eventData.reddit_click_id = redditClickId;
  }

  // 10. ChatGPT Ads
  if (enableChatGptAds) {
    let chatgptClickId = props.hs_chatgpt_click_id || props.chatgpt_click_id || props.oai_click_id || '';
    if (!chatgptClickId && props.hs_analytics_last_url) {
      chatgptClickId = extractUrlParam(props.hs_analytics_last_url, 'chatgpt_click_id') || extractUrlParam(props.hs_analytics_last_url, 'oai_click_id');
    }
    addParam('chatgpt_click_id', chatgptClickId);
    if (chatgptClickId) eventData.chatgpt_click_id = chatgptClickId;
  }

  // 11. UTM Campaign Parameters
  if (enableUtmParams) {
    const src = props.utm_source || props.first_touch_utm_source || extractUrlParam(props.hs_analytics_last_url, 'utm_source');
    const med = props.utm_medium || props.first_touch_utm_medium || extractUrlParam(props.hs_analytics_last_url, 'utm_medium');
    const cmp = props.utm_campaign || props.first_touch_utm_campaign || extractUrlParam(props.hs_analytics_last_url, 'utm_campaign');
    const trm = props.utm_term || extractUrlParam(props.hs_analytics_last_url, 'utm_term');
    const cnt = props.utm_content || extractUrlParam(props.hs_analytics_last_url, 'utm_content');
    addParam('utm_source', src);
    addParam('utm_medium', med);
    addParam('utm_campaign', cmp);
    addParam('utm_term', trm);
    addParam('utm_content', cnt);
  }

  // 12. Web Traffic & Analytics
  if (enableTrafficSources) {
    addParam('landing_page', props.hs_analytics_last_url || '');
    addParam('referrer', props.hs_analytics_last_referrer || '');
    addParam('original_traffic_source', props.hs_analytics_source || '');
    addParam('drill_down_1', props.hs_analytics_source_data_1 || '');
    addParam('drill_down_2', props.hs_analytics_source_data_2 || '');
  }

  return attr;
}

function buildUserData(props, contactId, phoneVal) {
  const ud = {};
  addCleanProp(ud, 'external_id', contactId ? ('' + contactId) : '');
  addCleanProp(ud, 'email', props.email || '');
  addCleanProp(ud, 'email_address', props.email || '');
  addCleanProp(ud, 'phone', phoneVal);
  addCleanProp(ud, 'phone_number', phoneVal);
  addCleanProp(ud, 'first_name', props.firstname || '');
  addCleanProp(ud, 'last_name', props.lastname || '');
  addCleanProp(ud, 'city', props.city || '');
  addCleanProp(ud, 'region', props.state || '');
  addCleanProp(ud, 'postal_code', props.zip || '');
  addCleanProp(ud, 'country', props.country || props.ip_country_code || '');

  addCleanProp(ud, 'em', props.email || '');
  addCleanProp(ud, 'ph', phoneVal);
  addCleanProp(ud, 'fn', props.firstname || '');
  addCleanProp(ud, 'ln', props.lastname || '');
  addCleanProp(ud, 'ct', props.city || '');
  addCleanProp(ud, 'st', props.state || '');
  addCleanProp(ud, 'zp', props.zip || '');

  const addr = {};
  addCleanProp(addr, 'first_name', props.firstname || '');
  addCleanProp(addr, 'last_name', props.lastname || '');
  addCleanProp(addr, 'street', props.address || '');
  addCleanProp(addr, 'city', props.city || '');
  addCleanProp(addr, 'region', props.state || '');
  addCleanProp(addr, 'postal_code', props.zip || '');
  addCleanProp(addr, 'country', props.country || props.ip_country_code || '');

  const hasAddr = (props.firstname || props.lastname || props.address || props.city || props.state || props.zip || props.country || props.ip_country_code);
  if (!omitEmptyProperties || hasAddr) {
    ud.address = addr;
  }

  if (props.associatedcompanyid) {
    ud.company = { id: props.associatedcompanyid };
  }

  return ud;
}

function enrichAndDispatchContact(evt, contactId, propName, propValue, eventTimeSec, occurredAtMs, onComplete) {
  if (propName === 'lifecyclestage' && !enableLifecycle) {
    onComplete();
    return;
  }
  if (propName === 'hs_lead_status' && !enableLeadStatus) {
    onComplete();
    return;
  }
  if (!enableUnqualified && (propValue === 'UNQUALIFIED' || propValue === 'closedlost')) {
    onComplete();
    return;
  }

  const propList = getRequestedPropertyList();
  if (propName && propList.indexOf(propName) === -1) {
    propList.push(propName);
  }
  const url = 'https://api.hubapi.com/crm/v3/objects/contacts/' + contactId + '?properties=' + propList.join(',');

  sendHttpRequest(url, {
    method: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    timeout: 4000
  }).then((res) => {
    let props = {};
    if (res.statusCode === 200) {
      props = JSON.parse(res.body).properties || {};
    }

    let eventName = null;
    if (propName === 'lifecyclestage') {
      const stage = (propValue || '').toLowerCase();
      if (stage === 'subscriber') eventName = 'lifecycle_subscriber';
      else if (stage === 'lead') eventName = 'lifecycle_lead';
      else if (stage === 'marketingqualifiedlead') eventName = 'lifecycle_mql';
      else if (stage === 'salesqualifiedlead') eventName = 'lifecycle_sql';
      else if (stage === 'opportunity') eventName = 'lifecycle_opportunity';
      else if (stage === 'customer') eventName = 'lifecycle_customer';
      else if (stage === 'evangelist') eventName = 'lifecycle_evangelist';
      else if (stage !== '') eventName = 'lifecycle_' + stage;
    } else if (propName === 'hs_lead_status') {
      const status = (propValue || '').toLowerCase();
      if (status === 'new') eventName = 'lead_status_new';
      else if (status === 'open') eventName = 'lead_status_open';
      else if (status === 'in_progress') eventName = 'lead_status_in_progress';
      else if (status === 'open_deal') eventName = 'lead_status_open_deal';
      else if (status === 'unqualified') eventName = 'lead_status_unqualified';
      else if (status === 'attempted_to_contact') eventName = 'lead_status_attempted_to_contact';
      else if (status === 'connected') eventName = 'lead_status_connected';
      else if (status === 'bad_timing') eventName = 'lead_status_bad_timing';
      else if (status !== '') eventName = 'lead_status_' + status;
    } else if (propName === 'engagements_last_meeting_booked') {
      eventName = 'contact_meeting_booked';
    } else if (propName === 'num_associated_deals') {
      eventName = 'contact_deal_associated';
    } else {
      const sanitizedProp = (propName || '').toLowerCase();
      const sanitizedVal = (propValue || '').toLowerCase();
      if (sanitizedVal && sanitizedVal.length <= 30 && sanitizedVal.indexOf(' ') === -1) {
        eventName = 'crm_' + sanitizedProp + '_' + sanitizedVal;
      } else {
        eventName = 'crm_' + sanitizedProp;
      }
    }

    if (!eventName || eventName === 'lifecycle_' || eventName === 'lead_status_' || eventName === 'deal_' || eventName === 'crm_') {
      onComplete();
      return;
    }

    const phoneVal = props.phone || props.mobilephone || '';

    let monetaryValue = 0;
    if (props.recent_deal_amount) monetaryValue = parseNumber(props.recent_deal_amount);
    else if (props.total_revenue) monetaryValue = parseNumber(props.total_revenue);
    else if (props.hs_analytics_revenue) monetaryValue = parseNumber(props.hs_analytics_revenue);

    const crmDetailsObj = {
      contact_id: contactId,
      object_type: 'contact',
      change_category: (propName === 'lifecyclestage') ? 'lifecycle_stage' : ((propName === 'hs_lead_status') ? 'lead_status' : 'contact_property'),
      lead_status: props.hs_lead_status || '',
      lifecycle_stage: props.lifecyclestage || '',
      property_updated: propName,
      updated_value: propValue,
      num_associated_deals: props.num_associated_deals ? props.num_associated_deals : 0,
      num_form_submissions: props.num_conversion_events ? props.num_conversion_events : 0,
      num_unique_forms_submitted: props.num_unique_conversion_events ? props.num_unique_conversion_events : 0,
      first_conversion_date: props.first_conversion_date || '',
      first_conversion_form: props.first_conversion_event_name || '',
      recent_conversion_date: props.recent_conversion_date || '',
      recent_conversion_form: props.recent_conversion_event_name || '',
      last_meeting_booked: props.engagements_last_meeting_booked || '',
      recent_deal_amount: props.recent_deal_amount ? parseNumber(props.recent_deal_amount) : 0,
      total_revenue: props.total_revenue ? parseNumber(props.total_revenue) : 0,
      owner_id: props.hubspot_owner_id || '',
      days_to_close: props.days_to_close || '',
      closedate: props.closedate || '',
      milestones: {
        date_entered_lead: props.hs_v2_date_entered_lead || '',
        date_entered_sql: props.hs_v2_date_entered_salesqualifiedlead || '',
        date_entered_opportunity: props.hs_v2_date_entered_opportunity || '',
        date_entered_customer: props.hs_v2_date_entered_customer || ''
      }
    };

    let cleanMilestone = '';
    if (propName === 'lifecyclestage') {
      cleanMilestone = (propValue || 'LIFECYCLE').toUpperCase();
    } else if (propName === 'hs_lead_status') {
      cleanMilestone = 'STATUS_' + (propValue || 'LEAD').toUpperCase();
    } else if (propName === 'engagements_last_meeting_booked') {
      cleanMilestone = 'MEETING';
    } else if (propName === 'num_associated_deals') {
      cleanMilestone = 'DEAL_ASSOCIATED';
    } else {
      cleanMilestone = (propName + (propValue ? ('_' + propValue) : '')).toUpperCase();
    }

    let sanitizedMilestone = '';
    const allowedChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_';
    for (let i = 0; i < cleanMilestone.length; i++) {
      const c = cleanMilestone.charAt(i);
      if (allowedChars.indexOf(c) !== -1) {
        sanitizedMilestone += c;
      } else if (c === ' ' || c === '-') {
        sanitizedMilestone += '_';
      }
    }
    if (sanitizedMilestone.length > 40) {
      sanitizedMilestone = sanitizedMilestone.substring(0, 40);
    }
    const contactEventId = 'HS_' + contactId + '_' + sanitizedMilestone;

    const eventData = {
      schema_version: '1.0'
    };

    if (includeEventObject) {
      eventData.event = {
        event_id: contactEventId,
        event_name: eventName,
        event_type: 'crm_conversion',
        event_time: eventTimeSec,
        event_source: 'hubspot',
        action_source: 'system_generated',
        object_type: 'contact',
        object_id: contactId ? ('' + contactId) : ''
      };
    }

    if (includeConversionData) {
      const convData = {
        conversion_name: eventName,
        conversion_value: monetaryValue,
        value: monetaryValue,
        currency: fallbackCurrency,
        transaction_id: contactEventId
      };
      eventData.conversion_data = convData;
    }

    if (includeUserData) {
      eventData.user_data = buildUserData(props, contactId, phoneVal);
    }

    if (includeAttributionData) {
      const attr = buildAttributionObject(props, occurredAtMs, eventData);
      eventData.attribution_data = attr;
      eventData.attribution = attr;
    }

    if (includeCrmData) {
      const crmData = {};
      addCleanProp(crmData, 'portal_id', props.portalId || (evt && evt.portalId ? ('' + evt.portalId) : ''));
      addCleanProp(crmData, 'contact_id', contactId ? ('' + contactId) : '');
      addCleanProp(crmData, 'company_id', props.associatedcompanyid ? ('' + props.associatedcompanyid) : '');
      addCleanProp(crmData, 'deal_id', props.recent_deal_id ? ('' + props.recent_deal_id) : '');
      addCleanProp(crmData, 'lifecycle_stage', props.lifecyclestage || '');
      addCleanProp(crmData, 'lead_status', props.hs_lead_status || '');
      addCleanProp(crmData, 'deal_stage', '');
      addCleanProp(crmData, 'pipeline', '');
      addCleanProp(crmData, 'owner_id', props.hubspot_owner_id || '');
      addCleanProp(crmData, 'num_associated_deals', props.num_associated_deals ? parseNumber(props.num_associated_deals) : 0);
      addCleanProp(crmData, 'last_meeting_booked', props.engagements_last_meeting_booked || '');
      addCleanProp(crmData, 'closedate', props.closedate || '');
      eventData.crm_data = crmData;
      eventData.crm_details = crmDetailsObj;
    }

    if (includeChangeData) {
      const chgData = {
        property_name: propName,
        current_value: propValue,
        change_type: 'property_change',
        changed_at: occurredAtMs
      };
      if (evt && evt.previousValue !== undefined) {
        chgData.previous_value = evt.previousValue;
      } else if (!omitEmptyProperties) {
        chgData.previous_value = '';
      }
      eventData.change_data = chgData;
    }

    if (includeConsentData) {
      eventData.consent_data = {
        analytics_storage: 'granted',
        ad_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted',
        marketing_consent: true
      };
    }

    if (includeMetadata) {
      eventData.metadata = {
        source_system: 'hubspot',
        integration_type: (evt && evt.subscriptionType ? 'app_webhook' : 'workflow_webhook'),
        environment: 'production',
        event_version: '1.0',
        partner_agent: 'antigravity'
      };
    }

    // Top-level bridge keys for standard Server GTM tags
    eventData.event_name = eventName;
    eventData.action_source = 'system_generated';
    eventData.event_source_category = (propName === 'lifecyclestage') ? 'lifecycle_stage' : ((propName === 'hs_lead_status') ? 'lead_status' : 'contact_property');
    eventData.client_id = props.original_ga4_client_id || ('crm.contact.' + contactId);
    eventData.event_time = eventTimeSec;
    eventData.event_time_seconds = eventTimeSec;
    eventData.event_time_ms = occurredAtMs;
    eventData.occurred_at = occurredAtMs;
    eventData.occurred_at_seconds = eventTimeSec;
    eventData.event_id = contactEventId;
    eventData.transaction_id = contactEventId;
    eventData.external_id = contactId ? ('' + contactId) : '';
    eventData.value = monetaryValue;
    eventData.currency = fallbackCurrency;

    eventData.custom_data = {
      value: monetaryValue,
      currency: fallbackCurrency,
      order_id: contactEventId
    };

    eventData.crm_lead_status = props.hs_lead_status || '';
    eventData.crm_lifecycle_stage = props.lifecyclestage || '';
    eventData.custom_property_name = propName || '';
    eventData.custom_property_value = propValue || '';

    runContainer(eventData, onComplete);
  }, onComplete);
}

function enrichAndDispatchDeal(evt, dealId, propName, propValue, eventTimeSec, occurredAtMs, onComplete) {
  if (!enableDeals) {
    onComplete();
    return;
  }
  if (!enableUnqualified && propValue === 'closedlost') {
    onComplete();
    return;
  }

  const assocUrl = 'https://api.hubapi.com/crm/v3/objects/deals/' + dealId + '/associations/contacts';

  sendHttpRequest(assocUrl, {
    method: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    timeout: 4000
  }).then((res) => {
    let contactId = null;
    if (res.statusCode === 200) {
      const assocData = JSON.parse(res.body);
      if (assocData.results && assocData.results.length > 0) {
        contactId = assocData.results[0].id;
      }
    }

    const dealPropsUrl = 'https://api.hubapi.com/crm/v3/objects/deals/' + dealId + '?properties=dealname,amount,dealstage,pipeline,closedate,dealcurrencycode,hubspot_owner_id';
    sendHttpRequest(dealPropsUrl, {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      timeout: 4000
    }).then((dRes) => {
      let dealProps = {};
      if (dRes.statusCode === 200) {
        dealProps = JSON.parse(dRes.body).properties || {};
      }

      if (contactId) {
        const propList = getRequestedPropertyList();
        const contactUrl = 'https://api.hubapi.com/crm/v3/objects/contacts/' + contactId + '?properties=' + propList.join(',');
        sendHttpRequest(contactUrl, {
          method: 'GET',
          headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
          },
          timeout: 4000
        }).then((cRes) => {
          let cProps = {};
          if (cRes.statusCode === 200) {
            cProps = JSON.parse(cRes.body).properties || {};
          }
          dispatchDeal(evt, dealId, contactId, propName, propValue, dealProps, cProps, eventTimeSec, occurredAtMs, onComplete);
        }, () => {
          dispatchDeal(evt, dealId, contactId, propName, propValue, dealProps, {}, eventTimeSec, occurredAtMs, onComplete);
        });
      } else {
        dispatchDeal(evt, dealId, null, propName, propValue, dealProps, {}, eventTimeSec, occurredAtMs, onComplete);
      }
    }, onComplete);
  }, onComplete);
}

function dispatchDeal(evt, dealId, contactId, propName, propValue, dealProps, cProps, eventTimeSec, occurredAtMs, onComplete) {
  let eventName = null;
  const stageVal = (propValue || '').toLowerCase();
  if (propName === 'dealstage') {
    if (stageVal.indexOf('closedwon') !== -1 || stageVal === 'won') eventName = 'deal_closed_won';
    else if (stageVal.indexOf('closedlost') !== -1 || stageVal === 'lost') eventName = 'deal_closed_lost';
    else if (stageVal.indexOf('contract') !== -1) eventName = 'deal_contract_sent';
    else if (stageVal.indexOf('qualified') !== -1) eventName = 'deal_qualified';
    else if (stageVal.indexOf('appointment') !== -1) eventName = 'deal_appointment_scheduled';
    else if (stageVal !== '') eventName = 'deal_stage_' + stageVal;
  } else if (propName === 'amount') {
    eventName = 'deal_amount_updated';
  } else {
    const sanitizedProp = (propName || '').toLowerCase();
    const sanitizedVal = (propValue || '').toLowerCase();
    if (sanitizedVal && sanitizedVal.length <= 30 && sanitizedVal.indexOf(' ') === -1) {
      eventName = 'deal_' + sanitizedProp + '_' + sanitizedVal;
    } else {
      eventName = 'deal_' + sanitizedProp;
    }
  }

  if (!eventName || eventName === 'deal_' || eventName === 'deal_stage_') {
    onComplete();
    return;
  }

  const dealAmount = parseNumber(dealProps.amount);
  const dealCurrency = dealProps.dealcurrencycode || fallbackCurrency;
  const phoneVal = cProps.phone || cProps.mobilephone || '';

  let dealEventId = 'DEAL_' + dealId;
  if (propName === 'dealstage') {
    const stageValUpper = (propValue || '').toUpperCase();
    if (stageValUpper.indexOf('CLOSEDWON') !== -1 || stageValUpper === 'WON') {
      dealEventId = 'DEAL_' + dealId + '_CLOSEDWON';
    } else if (stageValUpper.indexOf('CLOSEDLOST') !== -1 || stageValUpper === 'LOST') {
      dealEventId = 'DEAL_' + dealId + '_CLOSEDLOST';
    } else {
      let cleanStage = '';
      const allowedDealChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_';
      for (let i = 0; i < stageValUpper.length; i++) {
        const c = stageValUpper.charAt(i);
        if (allowedDealChars.indexOf(c) !== -1) cleanStage += c;
        else if (c === ' ' || c === '-') cleanStage += '_';
      }
      if (cleanStage.length > 30) cleanStage = cleanStage.substring(0, 30);
      dealEventId = 'DEAL_' + dealId + '_' + cleanStage;
    }
  } else if (propName && propName !== 'amount') {
    dealEventId = 'DEAL_' + dealId + '_' + propName.toUpperCase();
  }

  const eventData = {
    schema_version: '1.0'
  };

  if (includeEventObject) {
    eventData.event = {
      event_id: dealEventId,
      event_name: eventName,
      event_type: 'crm_conversion',
      event_time: eventTimeSec,
      event_source: 'hubspot',
      action_source: 'system_generated',
      object_type: 'deal',
      object_id: dealId ? ('' + dealId) : ''
    };
  }

  if (includeConversionData) {
    const convData = {
      conversion_name: eventName,
      conversion_value: dealAmount,
      value: dealAmount,
      currency: dealCurrency,
      transaction_id: dealEventId
    };
    eventData.conversion_data = convData;
  }

  if (includeUserData) {
    eventData.user_data = buildUserData(cProps, contactId, phoneVal);
  }

  if (includeAttributionData) {
    const attr = buildAttributionObject(cProps, occurredAtMs, eventData);
    eventData.attribution_data = attr;
    eventData.attribution = attr;
  }

  if (includeCrmData) {
    const crmData = {};
    addCleanProp(crmData, 'portal_id', (dealProps.portalId ? ('' + dealProps.portalId) : ''));
    addCleanProp(crmData, 'contact_id', contactId ? ('' + contactId) : '');
    addCleanProp(crmData, 'company_id', cProps.associatedcompanyid ? ('' + cProps.associatedcompanyid) : '');
    addCleanProp(crmData, 'deal_id', dealId ? ('' + dealId) : '');
    addCleanProp(crmData, 'lifecycle_stage', cProps.lifecyclestage || '');
    addCleanProp(crmData, 'lead_status', cProps.hs_lead_status || '');
    addCleanProp(crmData, 'deal_stage', dealProps.dealstage || '');
    addCleanProp(crmData, 'pipeline', dealProps.pipeline || '');
    addCleanProp(crmData, 'owner_id', dealProps.hubspot_owner_id || '');
    addCleanProp(crmData, 'num_associated_deals', 1);
    addCleanProp(crmData, 'closedate', dealProps.closedate || '');
    eventData.crm_data = crmData;

    eventData.crm_details = {
      deal_id: dealId,
      deal_name: dealProps.dealname || '',
      pipeline: dealProps.pipeline || '',
      deal_stage: dealProps.dealstage || '',
      property_updated: propName,
      updated_value: propValue,
      amount: dealAmount,
      currency: dealCurrency,
      closedate: dealProps.closedate || '',
      associated_contact_id: contactId || ''
    };
  }

  if (includeChangeData) {
    const chgData = {
      property_name: propName,
      current_value: propValue,
      change_type: 'property_change',
      changed_at: occurredAtMs
    };
    if (evt && evt.previousValue !== undefined) {
      chgData.previous_value = evt.previousValue;
    } else if (!omitEmptyProperties) {
      chgData.previous_value = '';
    }
    eventData.change_data = chgData;
  }

  if (includeConsentData) {
    eventData.consent_data = {
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      marketing_consent: true
    };
  }

  if (includeMetadata) {
    eventData.metadata = {
      source_system: 'hubspot',
      integration_type: (evt && evt.subscriptionType ? 'app_webhook' : 'workflow_webhook'),
      environment: 'production',
      event_version: '1.0',
      partner_agent: 'antigravity'
    };
  }

  // Top-level bridge keys for standard Server GTM tags
  eventData.event_name = eventName;
  eventData.action_source = 'system_generated';
  eventData.event_source_category = 'deal_pipeline';
  eventData.client_id = cProps.original_ga4_client_id || ('crm.deal.' + dealId);
  eventData.event_time = eventTimeSec;
  eventData.event_time_seconds = eventTimeSec;
  eventData.event_time_ms = occurredAtMs;
  eventData.occurred_at = occurredAtMs;
  eventData.occurred_at_seconds = eventTimeSec;
  eventData.event_id = dealEventId;
  eventData.transaction_id = dealEventId;
  eventData.order_id = dealEventId;
  eventData.external_id = contactId ? ('' + contactId) : '';
  eventData.value = dealAmount;
  eventData.currency = dealCurrency;

  eventData.custom_data = {
    value: dealAmount,
    currency: dealCurrency,
    order_id: dealEventId
  };
  eventData.custom_property_name = propName || '';
  eventData.custom_property_value = propValue || '';

  runContainer(eventData, onComplete);
}
`;

sections.SANDBOXED_JS_FOR_SERVER = sandboxedJs.trim();

// Assemble final content
const sectionOrder = ['INFO', 'TEMPLATE_PARAMETERS', 'SANDBOXED_JS_FOR_SERVER', 'SERVER_PERMISSIONS', 'TESTS', 'NOTES'];
let finalOutput = '';
for (let i = 0; i < sectionOrder.length; i++) {
  const sName = sectionOrder[i];
  finalOutput += '___' + sName + '___\n\n' + sections[sName] + '\n\n';
}

fs.writeFileSync(templatePath, finalOutput.trim() + '\n', 'utf8');
console.log('SUCCESS: Generated updated hubspot-crm-ingest-client.tpl with Math imported!');
