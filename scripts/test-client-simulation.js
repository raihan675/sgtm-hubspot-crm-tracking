const fs = require('fs');
const assert = require('assert');

const templatePath = 'C:/Users/Webanalyticspro BD/sgtm-hubspot-crm-tracking/templates/hubspot-crm-ingest-client.tpl';
const content = fs.readFileSync(templatePath, 'utf8');

// 1. Verify Structure & Delimiters
const parts = content.split('___');
assert(parts.length >= 11, 'Template must have all standard GTM ___ sections');

const sandboxedJsMatch = content.match(/___SANDBOXED_JS_FOR_SERVER___([\s\S]*?)___SERVER_PERMISSIONS___/);
assert(sandboxedJsMatch, 'Could not find SANDBOXED_JS_FOR_SERVER');
const sandboxedCode = sandboxedJsMatch[1].trim();

// 2. Syntax Verification
try {
  new Function('data', sandboxedCode);
  console.log('✔ SYNTAX CHECK: PASS (Zero JS syntax errors)');
} catch (err) {
  console.error('✘ SYNTAX CHECK FAILED:', err);
  process.exit(1);
}

// 3. Simulation Environment
function runClientSimulation(webhookPayload, templateData, mockHubSpotResponses, overrides) {
  let dispatchedEvents = [];
  let responseStatus = null;
  let responseBody = null;
  const opts = overrides || {};

  const apiMap = {
    getRequestPath: () => opts.path || templateData.webhookPath || '/hubspot-webhook',
    getRequestMethod: () => opts.method || 'POST',
    getRequestBody: () => (opts.rawBody !== undefined ? opts.rawBody : JSON.stringify(webhookPayload)),
    setResponseStatus: (code) => { responseStatus = code; },
    setResponseBody: (body) => { responseBody = body; },
    setResponseHeader: () => {},
    returnResponse: () => {},
    claimRequest: () => {},
    JSON: JSON,
    Math: Math,
    makeInteger: Math.floor,
    getTimestampMillis: () => 1795568400000,
    runContainer: (evtData, callback) => {
      dispatchedEvents.push(JSON.parse(JSON.stringify(evtData)));
      if (callback) callback();
    },
    sendHttpRequest: (url, opts) => {
      for (const pattern in mockHubSpotResponses) {
        if (url.indexOf(pattern) !== -1) {
          return Promise.resolve({
            statusCode: 200,
            body: JSON.stringify(mockHubSpotResponses[pattern])
          });
        }
      }
      return Promise.resolve({ statusCode: 404, body: '{}' });
    }
  };

  const customRequire = (name) => {
    if (apiMap[name]) return apiMap[name];
    throw new Error('Unknown require: ' + name);
  };

  const wrapped = '(function(data, require) {\n' + sandboxedCode + '\n})(data, customRequire);';
  const fn = new Function('data', 'customRequire', wrapped);
  fn(templateData, customRequire);

  return { dispatchedEvents, responseStatus, responseBody };
}

// Mock HubSpot API responses
const mockHubSpotResponses = {
  '/crm/v3/objects/contacts/123456': {
    properties: {
      email: 'customer@example.com',
      firstname: 'John',
      lastname: 'Doe',
      phone: '+1234567890',
      country: 'US',
      associatedcompanyid: '456789',
      lifecyclestage: 'salesqualifiedlead',
      hs_lead_status: 'qualified',
      recent_deal_amount: '2500',
      total_revenue: '5000',
      hubspot_owner_id: 'owner_123',
      num_associated_deals: '1',
      engagements_last_meeting_booked: '2026-11-20T10:00:00Z',
      hs_google_click_id: 'google_click_id_example',
      gbraid: 'google_braid_id_example',
      wbraid: 'google_web_to_app_id_example',
      original_ga4_client_id: '1183293839.1795367642',
      hs_facebook_click_id: 'facebook_click_id_example',
      fbc: 'fb.1.1795568400000.facebook_click_id_example',
      fbp: 'fb.1.1795568300000.1853015908',
      hs_facebook_ad_lead_id: '1849204829104820',
      hs_chatgpt_click_id: 'chatgpt_oai_click_id_example',
      utm_source: 'google',
      utm_medium: 'cpc',
      utm_campaign: 'brand_campaign',
      utm_content: 'ad_creative_01',
      utm_term: 'tracking services',
      hs_analytics_source: 'PAID_SEARCH',
      hs_analytics_source_data_1: 'Google AdWords',
      hs_analytics_source_data_2: 'brand_campaign',
      hs_analytics_last_url: 'https://example.com/services?gclid=google_click_id_example',
      hs_analytics_last_referrer: 'https://www.google.com/',
      hs_v2_date_entered_lead: '2026-11-20T10:00:00Z'
    }
  },
  '/crm/v3/objects/deals/789012/associations/contacts': {
    results: [{ id: '123456', type: 'deal_to_contact' }]
  },
  '/crm/v3/objects/deals/789012': {
    properties: {
      dealname: 'Enterprise Retainer',
      amount: '5000',
      dealstage: 'closedwon',
      pipeline: 'sales_pipeline',
      dealcurrencycode: 'USD',
      hubspot_owner_id: 'owner_123',
      closedate: '2026-11-28'
    }
  }
};

const contactWebhook = [
  {
    subscriptionType: 'contact.propertyChange',
    objectId: 123456,
    propertyName: 'lifecyclestage',
    propertyValue: 'salesqualifiedlead',
    previousValue: 'marketingqualifiedlead',
    occurredAt: 1795568400000,
    portalId: 987654
  }
];

const defaultSettings = {
  webhookPath: '/hubspot-webhook',
  hubspotToken: 'pat-na1-test-token',
  defaultCurrency: 'USD',
  enableLifecycleEvents: true,
  enableLeadStatusEvents: true,
  enableDealEvents: true,
  enableUnqualifiedEvents: true,
  omitEmptyProperties: true,
  includeEventObject: true,
  includeConversionData: true,
  includeUserData: true,
  includeAttributionData: true,
  includeCrmData: true,
  includeChangeData: true,
  includeConsentData: true,
  includeMetadata: true,
  enableMetaAds: true,
  enableGoogleAds: true,
  enableChatGptAds: true,
  enableUtmParams: true,
  enableTrafficSources: true,
  enableTikTokAds: true,
  enableLinkedInAds: true
};

const sim1 = runClientSimulation(contactWebhook, defaultSettings, mockHubSpotResponses);

setTimeout(() => {
  assert.strictEqual(sim1.dispatchedEvents.length, 1, 'Should dispatch 1 event');
  const evt = sim1.dispatchedEvents[0];
  console.log('\n✔ TEST 1: Contact Event Dispatched successfully!');
  console.log('Sample Clean Event Data:');
  console.log(JSON.stringify(evt, null, 2));

  // 1. Root assertions
  assert.strictEqual(evt.schema_version, '1.0');
  assert.strictEqual(evt.event_name, 'lifecycle_sql');

  // Verify NO duplicate root fields
  assert.strictEqual(evt.attribution, undefined, 'Duplicate attribution object MUST NOT exist');
  assert.strictEqual(evt.crm_details, undefined, 'crm_details MUST NOT exist, merged into crm_data');
  assert.strictEqual(evt.custom_data, undefined, 'custom_data MUST NOT exist');
  assert.strictEqual(evt.fbclid, undefined, 'fbclid MUST NOT exist at root');
  assert.strictEqual(evt.fbc, undefined, 'fbc MUST NOT exist at root');
  assert.strictEqual(evt.fbp, undefined, 'fbp MUST NOT exist at root');
  assert.strictEqual(evt.gclid, undefined, 'gclid MUST NOT exist at root');
  assert.strictEqual(evt.chatgpt_click_id, undefined, 'chatgpt_click_id MUST NOT exist at root');
  assert.strictEqual(evt.event_id, undefined, 'event_id MUST NOT exist at root (lives in event.event_id)');
  assert.strictEqual(evt.event_time, undefined, 'event_time MUST NOT exist at root (lives in event.event_time)');
  assert.strictEqual(evt.event_time_seconds, undefined, 'event_time_seconds MUST NOT exist at root');
  assert.strictEqual(evt.event_time_ms, undefined, 'event_time_ms MUST NOT exist at root');
  assert.strictEqual(evt.event_source_category, undefined, 'event_source_category MUST NOT exist at root');
  assert.strictEqual(evt.occurred_at, undefined, 'occurred_at MUST NOT exist at root');
  assert.strictEqual(evt.occurred_at_seconds, undefined, 'occurred_at_seconds MUST NOT exist at root');
  assert.strictEqual(evt.transaction_id, undefined, 'transaction_id MUST NOT exist at root');
  assert.strictEqual(evt.external_id, undefined, 'external_id MUST NOT exist at root');
  assert.strictEqual(evt.value, undefined, 'value MUST NOT exist at root');
  assert.strictEqual(evt.currency, undefined, 'currency MUST NOT exist at root');
  assert.strictEqual(evt.crm_lead_status, undefined, 'crm_lead_status MUST NOT exist at root');
  assert.strictEqual(evt.crm_lifecycle_stage, undefined, 'crm_lifecycle_stage MUST NOT exist at root');
  assert.strictEqual(evt.custom_property_name, undefined, 'custom_property_name MUST NOT exist at root');
  assert.strictEqual(evt.custom_property_value, undefined, 'custom_property_value MUST NOT exist at root');

  // 2. event object assertions
  assert(evt.event, 'event object must exist');
  assert.strictEqual(evt.event.event_id, 'HS_123456_SALESQUALIFIEDLEAD');
  assert.strictEqual(evt.event.event_name, 'lifecycle_sql');
  assert.strictEqual(evt.event.event_type, 'crm_conversion');
  assert.strictEqual(evt.event.event_source_category, 'lifecycle_stage');
  assert.strictEqual(evt.event.event_time, 1795568400);
  assert.strictEqual(evt.event.event_time_seconds, 1795568400);
  assert.strictEqual(evt.event.event_time_ms, 1795568400000);
  assert.strictEqual(evt.event.event_source, 'hubspot');
  assert.strictEqual(evt.event.action_source, 'system_generated');
  assert.strictEqual(evt.event.object_type, 'contact');
  assert.strictEqual(evt.event.object_id, '123456');

  // 3. conversion_data assertions
  assert(evt.conversion_data, 'conversion_data must exist');
  assert.strictEqual(evt.conversion_data.conversion_name, 'lifecycle_sql');
  assert.strictEqual(evt.conversion_data.conversion_value, 2500);
  assert.strictEqual(evt.conversion_data.value, 2500);
  assert.strictEqual(evt.conversion_data.currency, 'USD');
  assert.strictEqual(evt.conversion_data.transaction_id, 'HS_123456_SALESQUALIFIEDLEAD');

  // 4. user_data assertions (clean)
  assert(evt.user_data, 'user_data must exist');
  assert.strictEqual(evt.user_data.email, 'customer@example.com');
  assert.strictEqual(evt.user_data.phone, '+1234567890');
  assert.strictEqual(evt.user_data.fbc, undefined, 'fbc MUST NOT be in user_data');
  assert.strictEqual(evt.user_data.fbp, undefined, 'fbp MUST NOT be in user_data');
  assert.strictEqual(evt.user_data.ttp, undefined, 'ttp MUST NOT be in user_data');

  // 5. attribution_data assertions (flat & exclusive)
  assert(evt.attribution_data, 'attribution_data must exist');
  assert.strictEqual(evt.attribution_data.fbclid, 'facebook_click_id_example');
  assert.strictEqual(evt.attribution_data.fbc, 'fb.1.1795568400000.facebook_click_id_example');
  assert.strictEqual(evt.attribution_data.lead_id, '1849204829104820');
  assert.strictEqual(evt.attribution_data.gclid, 'google_click_id_example');
  assert.strictEqual(evt.attribution_data.client_id, '1183293839.1795367642');
  assert.strictEqual(evt.attribution_data.chatgpt_click_id, 'chatgpt_oai_click_id_example');
  assert.strictEqual(evt.attribution_data.original_traffic_source, 'PAID_SEARCH');

  // 6. crm_data assertions (merged & unified)
  assert(evt.crm_data, 'crm_data must exist');
  assert.strictEqual(evt.crm_data.portal_id, '987654');
  assert.strictEqual(evt.crm_data.contact_id, '123456');
  assert.strictEqual(evt.crm_data.object_type, 'contact');
  assert.strictEqual(evt.crm_data.change_category, 'lifecycle_stage');
  assert.strictEqual(evt.crm_data.lifecycle_stage, 'salesqualifiedlead');
  assert.strictEqual(evt.crm_data.lead_status, 'qualified');
  assert.strictEqual(evt.crm_data.property_updated, 'lifecyclestage');
  assert.strictEqual(evt.crm_data.updated_value, 'salesqualifiedlead');
  assert.strictEqual(evt.crm_data.num_associated_deals, 1);
  assert(evt.crm_data.milestones, 'milestones should be in crm_data');

  // 7. change_data assertions
  assert(evt.change_data, 'change_data must exist');
  assert.strictEqual(evt.change_data.property_name, 'lifecyclestage');
  assert.strictEqual(evt.change_data.current_value, 'salesqualifiedlead');
  assert.strictEqual(evt.change_data.previous_value, 'marketingqualifiedlead');

  // TEST CASE 2: Deal Event
  const dealWebhook = [
    {
      subscriptionType: 'deal.propertyChange',
      objectId: 789012,
      propertyName: 'dealstage',
      propertyValue: 'closedwon',
      occurredAt: 1795568400000,
      portalId: 987654
    }
  ];

  const sim2 = runClientSimulation(dealWebhook, defaultSettings, mockHubSpotResponses);

  setTimeout(() => {
    assert.strictEqual(sim2.dispatchedEvents.length, 1);
    const evt2 = sim2.dispatchedEvents[0];
    assert.strictEqual(evt2.event_name, 'deal_closed_won');
    assert.strictEqual(evt2.event.object_type, 'deal');
    assert.strictEqual(evt2.event.object_id, '789012');
    assert.strictEqual(evt2.event.event_time_seconds, 1795568400);
    assert.strictEqual(evt2.event.event_time_ms, 1795568400000);
    assert.strictEqual(evt2.crm_data.object_type, 'deal');
    assert.strictEqual(evt2.crm_data.deal_id, '789012');
    assert.strictEqual(evt2.crm_data.deal_stage, 'closedwon');
    assert.strictEqual(evt2.crm_data.amount, 5000);
    assert.strictEqual(evt2.custom_data, undefined);
    assert.strictEqual(evt2.attribution, undefined);
    console.log('\n✔ TEST 2: Deal Pipeline Event validated with clean payload!');

    // TEST CASE 3: Trailing slash matching
    const simTrailing = runClientSimulation(dealWebhook, { ...defaultSettings, webhookPath: '/hubspot-webhook' }, mockHubSpotResponses, { path: '/hubspot-webhook/' });

    // TEST CASE 4: Missing leading slash in settings
    const simNoSlash = runClientSimulation(dealWebhook, { ...defaultSettings, webhookPath: 'hubspot-webhook' }, mockHubSpotResponses, { path: '/hubspot-webhook' });

    // TEST CASE 5: GET / HEAD Verification Ping
    const simGet = runClientSimulation(null, defaultSettings, {}, { method: 'GET' });
    assert.strictEqual(simGet.responseStatus, 200, 'GET request must return 200 OK for webhook verification');
    console.log('✔ TEST 5: GET verification ping returns 200 OK!');

    // TEST CASE 6: Empty POST Ping
    const simEmpty = runClientSimulation('', defaultSettings, {}, { rawBody: '' });
    assert.strictEqual(simEmpty.responseStatus, 200, 'Empty POST must return 200 OK for ping');
    console.log('✔ TEST 6: Empty POST ping returns 200 OK!');

    // TEST CASE 7: API Enrichment Failure Fallback
    const simFailApi = runClientSimulation([
      {
        objectId: 999999,
        propertyName: 'hs_lead_status',
        propertyValue: 'IN_PROGRESS',
        occurredAt: 1795568400000
      }
    ], defaultSettings, {});

    setTimeout(() => {
      assert.strictEqual(simTrailing.dispatchedEvents.length, 1, 'Trailing slash path should match and dispatch');
      console.log('✔ TEST 3: Trailing slash path /hubspot-webhook/ correctly matched and accepted!');

      assert.strictEqual(simNoSlash.dispatchedEvents.length, 1, 'Settings without leading slash should match and dispatch');
      console.log('✔ TEST 4: Setting "hubspot-webhook" without leading slash matched successfully!');

      assert.strictEqual(simFailApi.dispatchedEvents.length, 1, 'Event must still dispatch even when HubSpot API enrichment fails');
      assert.strictEqual(simFailApi.dispatchedEvents[0].event_name, 'lead_status_in_progress');
      assert.strictEqual(simFailApi.dispatchedEvents[0].event.object_id, '999999');
      console.log('✔ TEST 7: Resilient fallback dispatches event even when HubSpot API fails/times out!');

      console.log('\n========================================');
      console.log('ALL TESTS PASSED WITH 100% SUCCESS!');
      console.log('========================================\n');
    }, 50);
  }, 50);

}, 50);
