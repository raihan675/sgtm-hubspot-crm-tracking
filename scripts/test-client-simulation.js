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
function runClientSimulation(webhookPayload, templateData, mockHubSpotResponses) {
  let dispatchedEvents = [];
  let responseStatus = null;
  let responseBody = null;

  const apiMap = {
    getRequestPath: () => templateData.webhookPath || '/hubspot-webhook',
    getRequestMethod: () => 'POST',
    getRequestBody: () => JSON.stringify(webhookPayload),
    setResponseStatus: (code) => { responseStatus = code; },
    setResponseBody: (body) => { responseBody = body; },
    setResponseHeader: () => {},
    returnResponse: () => {},
    claimRequest: () => {},
    JSON: JSON,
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
      hs_analytics_last_referrer: 'https://www.google.com/'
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

// TEST CASE 1: Contact Lifecycle Change with All Toggles Default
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

// Wait for promises in microtask queue
setTimeout(() => {
  assert.strictEqual(sim1.dispatchedEvents.length, 1, 'Should dispatch 1 event');
  const evt = sim1.dispatchedEvents[0];
  console.log('\n✔ TEST 1: Contact Event Dispatched successfully!');
  console.log('Sample Event Data Output:');
  console.log(JSON.stringify(evt, null, 2));

  // Assertions for payload structure
  assert.strictEqual(evt.schema_version, '1.0', 'schema_version must be 1.0');
  
  // Event object
  assert(evt.event, 'event object must exist');
  assert.strictEqual(evt.event.event_id, 'HS_123456_SALESQUALIFIEDLEAD');
  assert.strictEqual(evt.event.event_name, 'lifecycle_sql');
  assert.strictEqual(evt.event.event_type, 'crm_conversion');
  assert.strictEqual(evt.event.object_type, 'contact');
  assert.strictEqual(evt.event.object_id, '123456');

  // Conversion data
  assert(evt.conversion_data, 'conversion_data must exist');
  assert.strictEqual(evt.conversion_data.conversion_name, 'lifecycle_sql');
  assert.strictEqual(evt.conversion_data.conversion_value, 2500);
  assert.strictEqual(evt.conversion_data.currency, 'USD');
  assert.strictEqual(evt.conversion_data.transaction_id, 'HS_123456_SALESQUALIFIEDLEAD');

  // User data: clean, no cookies inside
  assert(evt.user_data, 'user_data must exist');
  assert.strictEqual(evt.user_data.email, 'customer@example.com');
  assert.strictEqual(evt.user_data.phone, '+1234567890');
  assert.strictEqual(evt.user_data.fbc, undefined, 'fbc MUST NOT be inside user_data');
  assert.strictEqual(evt.user_data.fbp, undefined, 'fbp MUST NOT be inside user_data');
  assert.strictEqual(evt.user_data.ttp, undefined, 'ttp MUST NOT be inside user_data');

  // Attribution data: flat structure
  assert(evt.attribution_data, 'attribution_data must exist');
  assert.strictEqual(evt.attribution_data.fbclid, 'facebook_click_id_example');
  assert.strictEqual(evt.attribution_data.fbc, 'fb.1.1795568400000.facebook_click_id_example');
  assert.strictEqual(evt.attribution_data.fbp, 'fb.1.1795568300000.1853015908');
  assert.strictEqual(evt.attribution_data.lead_id, '1849204829104820');
  assert.strictEqual(evt.attribution_data.gclid, 'google_click_id_example');
  assert.strictEqual(evt.attribution_data.client_id, '1183293839.1795367642');
  assert.strictEqual(evt.attribution_data.chatgpt_click_id, 'chatgpt_oai_click_id_example');
  assert.strictEqual(evt.attribution_data.utm_source, 'google');
  assert.strictEqual(evt.attribution_data.utm_medium, 'cpc');
  assert.strictEqual(evt.attribution_data.original_traffic_source, 'PAID_SEARCH');

  // CRM data
  assert(evt.crm_data, 'crm_data must exist');
  assert.strictEqual(evt.crm_data.portal_id, '987654');
  assert.strictEqual(evt.crm_data.contact_id, '123456');
  assert.strictEqual(evt.crm_data.lifecycle_stage, 'salesqualifiedlead');

  // Change data
  assert(evt.change_data, 'change_data must exist');
  assert.strictEqual(evt.change_data.property_name, 'lifecyclestage');
  assert.strictEqual(evt.change_data.previous_value, 'marketingqualifiedlead');
  assert.strictEqual(evt.change_data.current_value, 'salesqualifiedlead');

  // Consent data
  assert(evt.consent_data, 'consent_data must exist');
  assert.strictEqual(evt.consent_data.ad_storage, 'granted');

  // Metadata
  assert(evt.metadata, 'metadata must exist');
  assert.strictEqual(evt.metadata.source_system, 'hubspot');

  // Top-level bridge keys
  assert.strictEqual(evt.event_name, 'lifecycle_sql');
  assert.strictEqual(evt.value, 2500);
  assert.strictEqual(evt.currency, 'USD');
  assert.strictEqual(evt.lead_id, '1849204829104820');

  // TEST CASE 2: Section Exclusion Test (User disables change_data and metadata)
  const settingsWithoutChangeData = Object.assign({}, defaultSettings, {
    includeChangeData: false,
    includeMetadata: false
  });
  const sim2 = runClientSimulation(contactWebhook, settingsWithoutChangeData, mockHubSpotResponses);

  setTimeout(() => {
    assert.strictEqual(sim2.dispatchedEvents.length, 1);
    const evt2 = sim2.dispatchedEvents[0];
    assert.strictEqual(evt2.change_data, undefined, 'change_data should be omitted when disabled in settings');
    assert.strictEqual(evt2.metadata, undefined, 'metadata should be omitted when disabled in settings');
    assert(evt2.user_data, 'user_data should still be present');
    assert(evt2.attribution_data, 'attribution_data should still be present');
    console.log('\n✔ TEST 2: Section Exclusion Settings validated!');

    // TEST CASE 3: Deal Event Closed Won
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

    const sim3 = runClientSimulation(dealWebhook, defaultSettings, mockHubSpotResponses);

    setTimeout(() => {
      assert.strictEqual(sim3.dispatchedEvents.length, 1);
      const evt3 = sim3.dispatchedEvents[0];
      assert.strictEqual(evt3.event.event_name, 'deal_closed_won');
      assert.strictEqual(evt3.event.object_type, 'deal');
      assert.strictEqual(evt3.event.object_id, '789012');
      assert.strictEqual(evt3.conversion_data.value, 5000);
      assert.strictEqual(evt3.crm_data.deal_id, '789012');
      assert.strictEqual(evt3.crm_data.deal_stage, 'closedwon');
      console.log('\n✔ TEST 3: Deal Pipeline Event validated!');
      console.log('\n========================================');
      console.log('ALL VERIFICATION & SIMULATION TESTS PASSED!');
      console.log('========================================\n');
    }, 50);

  }, 50);

}, 50);
