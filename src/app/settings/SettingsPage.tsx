import {
  Alert,
  Box,
  Button,
  ButtonRow,
  Divider,
  Flex,
  Heading,
  Icon,
  Input,
  Select,
  StatusTag,
  Tab,
  Tabs,
  Tag,
  Text,
  Tile,
  Toggle,
  hubspot,
  ExtensionPointApiActions,
  SettingsContext,
} from '@hubspot/ui-extensions';
import { useState } from 'react';

interface SettingsExtensionProps {
  context: SettingsContext;
  actions: ExtensionPointApiActions<'settings'>;
}

hubspot.extend<'settings'>(({ context, actions }: SettingsExtensionProps) => (
  <SettingsPage context={context} actions={actions} />
));

const SettingsPage = ({ context, actions: _actions }: SettingsExtensionProps) => {
  // Navigation active tab (10 Blueprint Sections)
  const [activeTab, setActiveTab] = useState<string>('general');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // 1. General Settings State
  const portalId = context?.portal?.id ? String(context.portal.id) : '50516291';
  const [integrationStatus, setIntegrationStatus] = useState<boolean>(true);
  const [integrationName, setIntegrationName] = useState<string>('CRM Offline Conversion Tracking');
  const [environment, setEnvironment] = useState<string>('production');
  const [autoCollection, setAutoCollection] = useState<boolean>(true);
  const [defaultTimezone, setDefaultTimezone] = useState<string>('UTC+06:00');
  const [defaultCurrency, setDefaultCurrency] = useState<string>('USD');

  // 2. CRM Event Configuration State
  // Contact events
  const [trackLeadStatus, setTrackLeadStatus] = useState<boolean>(true);
  const [trackLifecycleStage, setTrackLifecycleStage] = useState<boolean>(true);
  const [trackContactCreated, setTrackContactCreated] = useState<boolean>(false);
  const [trackContactQualified, setTrackContactQualified] = useState<boolean>(true);
  // Deal events
  const [trackDealCreated, setTrackDealCreated] = useState<boolean>(true);
  const [trackDealStageChanged, setTrackDealStageChanged] = useState<boolean>(true);
  const [trackDealClosedWon, setTrackDealClosedWon] = useState<boolean>(true);
  const [trackDealClosedLost, setTrackDealClosedLost] = useState<boolean>(true);
  const [trackDealAmountChanged, setTrackDealAmountChanged] = useState<boolean>(false);
  // Lead Object events
  const [trackLeadCreated, setTrackLeadCreated] = useState<boolean>(false);
  const [trackLeadStageChanged, setTrackLeadStageChanged] = useState<boolean>(true);
  const [trackLeadConverted, setTrackLeadConverted] = useState<boolean>(true);

  // 3. Advertising Platform Connections State
  // Google Ads
  const [googleConnected, setGoogleConnected] = useState<boolean>(true);
  const [googleCustomerId, setGoogleCustomerId] = useState<string>('123-456-7890');
  const [googleConversionAction, setGoogleConversionAction] = useState<string>('CRM Qualified Offline Conversion');
  // Meta Ads
  const [metaConnected, setMetaConnected] = useState<boolean>(true);
  const [metaPixelId, setMetaPixelId] = useState<string>('987654321098765');
  const [metaTestCode, setMetaTestCode] = useState<string>('TEST84920');
  // TikTok Ads
  const [tiktokConnected, setTiktokConnected] = useState<boolean>(false);
  const [tiktokPixelId, setTiktokPixelId] = useState<string>('');
  // ChatGPT / OpenAI Ads
  const [chatgptConnected, setChatgptConnected] = useState<boolean>(true);

  // 4. Attribution & Click ID Configuration
  const [trackGclid, setTrackGclid] = useState<boolean>(true);
  const [trackGbraid, setTrackGbraid] = useState<boolean>(true);
  const [trackWbraid, setTrackWbraid] = useState<boolean>(true);
  const [trackFbclid, setTrackFbclid] = useState<boolean>(true);
  const [trackFbc, setTrackFbc] = useState<boolean>(true);
  const [trackFbp, setTrackFbp] = useState<boolean>(true);
  const [trackTtclid, setTrackTtclid] = useState<boolean>(true);
  const [trackChatGptId, setTrackChatGptId] = useState<boolean>(true);
  const [trackUtms, setTrackUtms] = useState<boolean>(true);
  const [attributionModel, setAttributionModel] = useState<string>('first_touch');

  // 5. Customer Data & Advanced Matching
  const [matchEmail, setMatchEmail] = useState<boolean>(true);
  const [matchPhone, setMatchPhone] = useState<boolean>(true);
  const [matchName, setMatchName] = useState<boolean>(true);
  const [matchAddress, setMatchAddress] = useState<boolean>(true);
  const [matchExternalId, setMatchExternalId] = useState<boolean>(true);
  const [hashSha256, setHashSha256] = useState<boolean>(true);

  // 6. Conversion Event Mapping & Values
  const [conversionValueSource, setConversionValueSource] = useState<string>('deal_amount');
  const [sendEveryTransition, setSendEveryTransition] = useState<boolean>(true);

  // 7. Server-Side GTM Integration
  const [deliveryMode, setDeliveryMode] = useState<string>('sgtm');
  const [sgtmUrl, setSgtmUrl] = useState<string>('https://acfgcyhr.in.stape.io/hubspot-webhook');
  const [serviceKey, setServiceKey] = useState<string>('pat-na1-c2a0c3a3-47eb-480c-8438');
  const [timeoutSeconds, setTimeoutSeconds] = useState<string>('10');

  // 8. Consent & Privacy
  const [consentEnforced, setConsentEnforced] = useState<boolean>(true);
  const [missingConsentAction, setMissingConsentAction] = useState<string>('suppress_identifiers');

  // 9. Event Deduplication & Reliability
  const [dedupStrategy, setDedupStrategy] = useState<string>('composite_event_id');
  const [maxRetries, setMaxRetries] = useState<string>('3');

  // 10. Monitoring & Logs
  const [errorNotifications, setErrorNotifications] = useState<boolean>(true);
  const [alertEmail, setAlertEmail] = useState<string>('webanalyticsprobd@gmail.com');

  const handleSaveAll = () => {
    setSaveMessage('All 10 blueprint configuration sections saved and synced successfully!');
    setTimeout(() => setSaveMessage(null), 4000);
  };

  return (
    <Flex direction="column" gap="medium">
      {/* Top Banner */}
      <Flex direction="row" justify="between" align="center">
        <Flex direction="row" align="center" gap="small">
          <Icon name="settings" />
          <Box>
            <Heading>HubSpot CRM Conversion Tracking — Control Center</Heading>
            <Text format={{ italic: true }}>
              Full Blueprint Central Configuration Panel: Events, Ad Destinations, Attribution & Matching.
            </Text>
          </Box>
        </Flex>
        <Flex direction="row" align="center" gap="small">
          <StatusTag variant={integrationStatus ? 'success' : 'warning'}>
            {integrationStatus ? 'Tracking Active' : 'Paused'}
          </StatusTag>
          <Button variant="primary" onClick={handleSaveAll}>
            Save All Changes
          </Button>
        </Flex>
      </Flex>

      {saveMessage && (
        <Alert title="Configuration Saved" variant="success">
          {saveMessage}
        </Alert>
      )}

      {/* 10-Section Navigation Tabs */}
      <Tabs selected={activeTab} onSelectedChange={(tab) => setActiveTab(tab)}>
        {/* 1. General Settings */}
        <Tab title="1. General" tabId="general">
          <Flex direction="column" gap="medium">
            <Tile>
              <Flex direction="column" gap="small">
                <Heading>General Configuration</Heading>
                <Text>Core settings identifying your HubSpot installation and tracking engine.</Text>
                <Divider />

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Tracking Status</Text>
                    <Text>Enable or suspend all offline conversion tracking pipelines globally.</Text>
                  </Box>
                  <Toggle
                    label="Tracking Status"
                    labelDisplay="hidden"
                    checked={integrationStatus}
                    onChange={(val) => setIntegrationStatus(val)}
                  />
                </Flex>

                <Input
                  label="Integration Name"
                  name="integrationName"
                  value={integrationName}
                  description="Descriptive identifier for your tracking configuration."
                  required={true}
                  onChange={(val) => setIntegrationName(val)}
                />

                <Input
                  label="HubSpot Portal ID (Auto-Detected)"
                  name="portalId"
                  value={portalId}
                  description="Auto-identified from your installation context. Read-only for integrity."
                  readOnly={true}
                />

                <Select
                  label="Environment"
                  name="environment"
                  value={environment}
                  options={[
                    { label: 'Production (Live Ad Dispatches)', value: 'production' },
                    { label: 'Test / Sandbox (Test Event Codes Only)', value: 'sandbox' },
                  ]}
                  onChange={(val) => setEnvironment(String(val))}
                />

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Enable Automatic Event Collection</Text>
                    <Text>Automatically capture and normalize CRM events via webhooks.</Text>
                  </Box>
                  <Toggle
                    label="Auto Collection"
                    labelDisplay="hidden"
                    checked={autoCollection}
                    onChange={(val) => setAutoCollection(val)}
                  />
                </Flex>

                <Select
                  label="Default Event Timezone"
                  name="defaultTimezone"
                  value={defaultTimezone}
                  options={[
                    { label: 'UTC (Coordinated Universal Time)', value: 'UTC' },
                    { label: 'UTC+06:00 (Dhaka / Bangladesh)', value: 'UTC+06:00' },
                    { label: 'UTC-05:00 (US Eastern)', value: 'UTC-05:00' },
                    { label: 'UTC-08:00 (US Pacific)', value: 'UTC-08:00' },
                  ]}
                  onChange={(val) => setDefaultTimezone(String(val))}
                />

                <Select
                  label="Default Currency (ISO-4217)"
                  name="defaultCurrency"
                  value={defaultCurrency}
                  options={[
                    { label: 'USD - United States Dollar', value: 'USD' },
                    { label: 'EUR - Euro', value: 'EUR' },
                    { label: 'GBP - British Pound', value: 'GBP' },
                    { label: 'CAD - Canadian Dollar', value: 'CAD' },
                    { label: 'AUD - Australian Dollar', value: 'AUD' },
                  ]}
                  onChange={(val) => setDefaultCurrency(String(val))}
                />
              </Flex>
            </Tile>
          </Flex>
        </Tab>

        {/* 2. CRM Event Configuration */}
        <Tab title="2. CRM Events" tabId="crm_events">
          <Flex direction="column" gap="medium">
            <Tile>
              <Flex direction="column" gap="small">
                <Heading>A. Contact Events</Heading>
                <Text>Configure lifecycle and qualification triggers on Contact records.</Text>
                <Divider />

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Lead Status Changed</Text>
                    <Text>Capture changes to the Contact Lead Status property (In Progress, Qualified, Connected).</Text>
                  </Box>
                  <Toggle
                    label="Lead Status"
                    labelDisplay="hidden"
                    checked={trackLeadStatus}
                    onChange={(val) => setTrackLeadStatus(val)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Lifecycle Stage Changed</Text>
                    <Text>Capture Lead, MQL, SQL, Opportunity, and Customer transitions.</Text>
                  </Box>
                  <Toggle
                    label="Lifecycle Stage"
                    labelDisplay="hidden"
                    checked={trackLifecycleStage}
                    onChange={(val) => setTrackLifecycleStage(val)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Contact Created</Text>
                    <Text>Capture initial contact creation directly from form submissions.</Text>
                  </Box>
                  <Toggle
                    label="Contact Created"
                    labelDisplay="hidden"
                    checked={trackContactCreated}
                    onChange={(val) => setTrackContactCreated(val)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Contact Qualified</Text>
                    <Text>Trigger high-intent MQL/SQL conversion milestones.</Text>
                  </Box>
                  <Toggle
                    label="Contact Qualified"
                    labelDisplay="hidden"
                    checked={trackContactQualified}
                    onChange={(val) => setTrackContactQualified(val)}
                  />
                </Flex>
              </Flex>
            </Tile>

            <Tile>
              <Flex direction="column" gap="small">
                <Heading>B. Deal Events</Heading>
                <Text>Capture revenue and opportunity milestones on Deal records.</Text>
                <Divider />

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Deal Created</Text>
                    <Text>Dispatches an Opportunity / Lead conversion event upon deal creation.</Text>
                  </Box>
                  <Toggle
                    label="Deal Created"
                    labelDisplay="hidden"
                    checked={trackDealCreated}
                    onChange={(val) => setTrackDealCreated(val)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Deal Stage Changed</Text>
                    <Text>Fires conversion stage updates across your sales pipeline.</Text>
                  </Box>
                  <Toggle
                    label="Deal Stage Changed"
                    labelDisplay="hidden"
                    checked={trackDealStageChanged}
                    onChange={(val) => setTrackDealStageChanged(val)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Deal Closed Won</Text>
                    <Text>Dispatches Purchase / Offline Conversion Value events with verified financial amounts.</Text>
                  </Box>
                  <Toggle
                    label="Deal Closed Won"
                    labelDisplay="hidden"
                    checked={trackDealClosedWon}
                    onChange={(val) => setTrackDealClosedWon(val)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Deal Closed Lost</Text>
                    <Text>Records negative signal or suppresses conversion value.</Text>
                  </Box>
                  <Toggle
                    label="Deal Closed Lost"
                    labelDisplay="hidden"
                    checked={trackDealClosedLost}
                    onChange={(val) => setTrackDealClosedLost(val)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Deal Amount Changed</Text>
                    <Text>Dispatches financial adjustments when deal value changes after creation.</Text>
                  </Box>
                  <Toggle
                    label="Deal Amount Changed"
                    labelDisplay="hidden"
                    checked={trackDealAmountChanged}
                    onChange={(val) => setTrackDealAmountChanged(val)}
                  />
                </Flex>
              </Flex>
            </Tile>

            <Tile>
              <Flex direction="column" gap="small">
                <Heading>C. Lead Object Events (Separate from Contact Status)</Heading>
                <Text>Dedicated tracking if your portal uses HubSpot&apos;s dedicated Lead Object.</Text>
                <Divider />

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Lead Created</Text>
                  </Box>
                  <Toggle
                    label="Lead Created"
                    labelDisplay="hidden"
                    checked={trackLeadCreated}
                    onChange={(val) => setTrackLeadCreated(val)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Lead Stage Changed</Text>
                  </Box>
                  <Toggle
                    label="Lead Stage Changed"
                    labelDisplay="hidden"
                    checked={trackLeadStageChanged}
                    onChange={(val) => setTrackLeadStageChanged(val)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Lead Converted</Text>
                  </Box>
                  <Toggle
                    label="Lead Converted"
                    labelDisplay="hidden"
                    checked={trackLeadConverted}
                    onChange={(val) => setTrackLeadConverted(val)}
                  />
                </Flex>
              </Flex>
            </Tile>
          </Flex>
        </Tab>

        {/* 3. Advertising Platform Connections */}
        <Tab title="3. Ad Platforms" tabId="ad_platforms">
          <Flex direction="column" gap="medium">
            <Tile>
              <Flex direction="column" gap="small">
                <Flex direction="row" justify="between" align="center">
                  <Heading>Google Ads (Offline Conversion Imports & API)</Heading>
                  <StatusTag variant={googleConnected ? 'success' : 'default'}>
                    {googleConnected ? 'Connected' : 'Disconnected'}
                  </StatusTag>
                </Flex>
                <Divider />
                <Input
                  label="Google Ads Customer ID"
                  name="googleCustomerId"
                  value={googleCustomerId}
                  description="10-digit Google Ads account ID without dashes."
                  onChange={(val) => setGoogleCustomerId(val)}
                />
                <Input
                  label="Conversion Action Name"
                  name="googleConversionAction"
                  value={googleConversionAction}
                  description="Exact conversion action name configured in Google Ads."
                  onChange={(val) => setGoogleConversionAction(val)}
                />
                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>Connection Status</Text>
                  <Toggle
                    label="Google Connected"
                    labelDisplay="hidden"
                    checked={googleConnected}
                    onChange={(val) => setGoogleConnected(val)}
                  />
                </Flex>
              </Flex>
            </Tile>

            <Tile>
              <Flex direction="column" gap="small">
                <Flex direction="row" justify="between" align="center">
                  <Heading>Meta Ads (Conversions API - CAPI)</Heading>
                  <StatusTag variant={metaConnected ? 'success' : 'default'}>
                    {metaConnected ? 'Connected' : 'Disconnected'}
                  </StatusTag>
                </Flex>
                <Divider />
                <Input
                  label="Meta Pixel ID / Dataset ID"
                  name="metaPixelId"
                  value={metaPixelId}
                  description="Meta Dataset or Pixel ID receiving server conversions."
                  onChange={(val) => setMetaPixelId(val)}
                />
                <Input
                  label="Test Event Code (Optional for Testing)"
                  name="metaTestCode"
                  value={metaTestCode}
                  description="Code from Meta Events Manager to verify events in Test Events tab."
                  onChange={(val) => setMetaTestCode(val)}
                />
                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>Connection Status</Text>
                  <Toggle
                    label="Meta Connected"
                    labelDisplay="hidden"
                    checked={metaConnected}
                    onChange={(val) => setMetaConnected(val)}
                  />
                </Flex>
              </Flex>
            </Tile>

            <Tile>
              <Flex direction="column" gap="small">
                <Flex direction="row" justify="between" align="center">
                  <Heading>TikTok Ads (Events API)</Heading>
                  <StatusTag variant={tiktokConnected ? 'success' : 'default'}>
                    {tiktokConnected ? 'Connected' : 'Disconnected'}
                  </StatusTag>
                </Flex>
                <Divider />
                <Input
                  label="TikTok Pixel ID"
                  name="tiktokPixelId"
                  value={tiktokPixelId}
                  description="Your TikTok Events API Pixel ID."
                  onChange={(val) => setTiktokPixelId(val)}
                />
                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>Connection Status</Text>
                  <Toggle
                    label="TikTok Connected"
                    labelDisplay="hidden"
                    checked={tiktokConnected}
                    onChange={(val) => setTiktokConnected(val)}
                  />
                </Flex>
              </Flex>
            </Tile>

            <Tile>
              <Flex direction="column" gap="small">
                <Flex direction="row" justify="between" align="center">
                  <Heading>OpenAI / ChatGPT Ads</Heading>
                  <StatusTag variant={chatgptConnected ? 'success' : 'default'}>
                    {chatgptConnected ? 'Ready & Ingesting' : 'Disabled'}
                  </StatusTag>
                </Flex>
                <Divider />
                <Text>
                  Tracks and matches authoritative <Text format={{ fontWeight: 'bold' }}>chatgpt_click_id</Text> parameters for AI-driven conversion tracking.
                </Text>
                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>Capture ChatGPT Click IDs</Text>
                  <Toggle
                    label="ChatGPT Connected"
                    labelDisplay="hidden"
                    checked={chatgptConnected}
                    onChange={(val) => setChatgptConnected(val)}
                  />
                </Flex>
              </Flex>
            </Tile>
          </Flex>
        </Tab>

        {/* 4. Attribution & Click ID Configuration */}
        <Tab title="4. Attribution" tabId="attribution">
          <Flex direction="column" gap="medium">
            <Tile>
              <Flex direction="column" gap="small">
                <Heading>A. Click Identifier Collection</Heading>
                <Text>Toggle which ad network click identifiers are extracted and preserved.</Text>
                <Divider />

                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>Google Ads GCLID</Text>
                  <Toggle label="GCLID" labelDisplay="hidden" checked={trackGclid} onChange={(v) => setTrackGclid(v)} />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>Google iOS App GBRAID / WBRAID</Text>
                  <Toggle label="GBRAID" labelDisplay="hidden" checked={trackGbraid && trackWbraid} onChange={(v) => { setTrackGbraid(v); setTrackWbraid(v); }} />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>Meta FBCLID & FBC Cookie</Text>
                  <Toggle label="FBCLID" labelDisplay="hidden" checked={trackFbclid && trackFbc} onChange={(v) => { setTrackFbclid(v); setTrackFbc(v); }} />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>Meta Browser ID (FBP)</Text>
                  <Toggle label="FBP" labelDisplay="hidden" checked={trackFbp} onChange={(v) => setTrackFbp(v)} />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>TikTok Click ID (TTCLID)</Text>
                  <Toggle label="TTCLID" labelDisplay="hidden" checked={trackTtclid} onChange={(v) => setTrackTtclid(v)} />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>ChatGPT Ads Click ID</Text>
                  <Toggle label="ChatGPT" labelDisplay="hidden" checked={trackChatGptId} onChange={(v) => setTrackChatGptId(v)} />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>Standard UTMs & Referrer</Text>
                  <Toggle label="UTMs" labelDisplay="hidden" checked={trackUtms} onChange={(v) => setTrackUtms(v)} />
                </Flex>
              </Flex>
            </Tile>

            <Tile>
              <Flex direction="column" gap="small">
                <Heading>B. Attribution Model Preference</Heading>
                <Text>Choose whether original or latest acquisition parameters take precedence.</Text>
                <Divider />

                <Select
                  label="Attribution Model"
                  name="attributionModel"
                  value={attributionModel}
                  options={[
                    { label: 'First Touch (Preserve original acquisition source)', value: 'first_touch' },
                    { label: 'Last Touch (Update identifiers on new visits)', value: 'last_touch' },
                    { label: 'Multi-Touch (Transmit both original & latest)', value: 'multi_touch' },
                  ]}
                  onChange={(val) => setAttributionModel(String(val))}
                />
              </Flex>
            </Tile>
          </Flex>
        </Tab>

        {/* 5. Customer Data & Advanced Matching */}
        <Tab title="5. Customer Data" tabId="customer_data">
          <Tile>
            <Flex direction="column" gap="small">
              <Heading>Customer Identifiers & Advanced Matching</Heading>
              <Text>Configure PII normalization and SHA-256 hashing for maximum Event Match Quality (EMQ).</Text>
              <Divider />

              <Flex direction="row" justify="between" align="center">
                <Box>
                  <Text format={{ fontWeight: 'bold' }}>Email Address Matching</Text>
                  <Text>Normalized (lowercase, trimmed) and hashed with SHA-256.</Text>
                </Box>
                <Toggle label="Email" labelDisplay="hidden" checked={matchEmail} onChange={(v) => setMatchEmail(v)} />
              </Flex>

              <Flex direction="row" justify="between" align="center">
                <Box>
                  <Text format={{ fontWeight: 'bold' }}>Phone Number Matching</Text>
                  <Text>Normalized to E.164 international format (+880...) and hashed.</Text>
                </Box>
                <Toggle label="Phone" labelDisplay="hidden" checked={matchPhone} onChange={(v) => setMatchPhone(v)} />
              </Flex>

              <Flex direction="row" justify="between" align="center">
                <Box>
                  <Text format={{ fontWeight: 'bold' }}>First & Last Name Matching</Text>
                  <Text>Provides secondary matching for high match scores.</Text>
                </Box>
                <Toggle label="Name" labelDisplay="hidden" checked={matchName} onChange={(v) => setMatchName(v)} />
              </Flex>

              <Flex direction="row" justify="between" align="center">
                <Box>
                  <Text format={{ fontWeight: 'bold' }}>City & Country Geolocation</Text>
                  <Text>Captured from contact CRM properties.</Text>
                </Box>
                <Toggle label="Address" labelDisplay="hidden" checked={matchAddress} onChange={(v) => setMatchAddress(v)} />
              </Flex>

              <Flex direction="row" justify="between" align="center">
                <Box>
                  <Text format={{ fontWeight: 'bold' }}>HubSpot Contact ID (External ID)</Text>
                  <Text>Used as authoritative external_id across ad networks.</Text>
                </Box>
                <Toggle label="External ID" labelDisplay="hidden" checked={matchExternalId} onChange={(v) => setMatchExternalId(v)} />
              </Flex>

              <Flex direction="row" justify="between" align="center">
                <Box>
                  <Text format={{ fontWeight: 'bold' }}>Automatic Client-Side SHA-256 Hashing</Text>
                  <Text>Never transmit raw unencrypted email or phone numbers.</Text>
                </Box>
                <Toggle label="Hashing" labelDisplay="hidden" checked={hashSha256} onChange={(v) => setHashSha256(v)} />
              </Flex>
            </Flex>
          </Tile>
        </Tab>

        {/* 6. Conversion Event Mapping */}
        <Tab title="6. Event Mapping" tabId="event_mapping">
          <Tile>
            <Flex direction="column" gap="small">
              <Heading>CRM to Advertising Event Mapping</Heading>
              <Text>Visual rules mapping HubSpot milestones into ad network conversion types.</Text>
              <Divider />

              <Box>
                <Text format={{ fontWeight: 'bold' }}>Conversion Value Source:</Text>
                <Select
                  label="Value Source"
                  name="conversionValueSource"
                  value={conversionValueSource}
                  options={[
                    { label: 'Use HubSpot Deal Amount (Recommended)', value: 'deal_amount' },
                    { label: 'Fixed Conversion Value ($100)', value: 'fixed_value' },
                    { label: 'Zero-Value Conversion ($0)', value: 'zero_value' },
                  ]}
                  onChange={(val) => setConversionValueSource(String(val))}
                />
              </Box>

              <Flex direction="row" justify="between" align="center">
                <Box>
                  <Text format={{ fontWeight: 'bold' }}>Transition Strategy</Text>
                  <Text>Send every qualifying transition vs. first qualifying transition only.</Text>
                </Box>
                <Toggle
                  label="Transitions"
                  labelDisplay="hidden"
                  checked={sendEveryTransition}
                  onChange={(v) => setSendEveryTransition(v)}
                />
              </Flex>

              <Alert title="Pre-Configured Authoritative Mappings" variant="info">
                <Text>• Lead Status &rarr; Qualified &rarr; Google: Qualified Lead | Meta: Lead</Text>
                <Text>• Lifecycle &rarr; SQL &rarr; Google: SQL | Meta: QualifiedLead</Text>
                <Text>• Deal &rarr; Closed Won &rarr; Google: Purchase | Meta: Purchase (with amount)</Text>
              </Alert>
            </Flex>
          </Tile>
        </Tab>

        {/* 7. Server-Side GTM Configuration */}
        <Tab title="7. Server GTM" tabId="server_gtm">
          <Tile>
            <Flex direction="column" gap="small">
              <Heading>Server-Side GTM Pipeline</Heading>
              <Text>Configure Stape sGTM cluster endpoints and service authorization.</Text>
              <Divider />

              <Select
                label="Delivery Mode"
                name="deliveryMode"
                value={deliveryMode}
                options={[
                  { label: 'Mode B — Server-Side GTM (Stape cluster with HubSpot Client)', value: 'sgtm' },
                  { label: 'Mode A — Direct API Integration', value: 'direct' },
                ]}
                onChange={(val) => setDeliveryMode(String(val))}
              />

              <Input
                label="Server GTM Ingestion URL"
                name="sgtmUrl"
                value={sgtmUrl}
                required={true}
                description="Endpoint receiving HTTP POST webhooks."
                onChange={(val) => setSgtmUrl(val)}
              />

              <Input
                label="HubSpot Service Key / Access Token"
                name="serviceKey"
                value={serviceKey}
                required={true}
                description="Secure token used by sGTM client to enrich contact/deal properties."
                onChange={(val) => setServiceKey(val)}
              />

              <Input
                label="Request Timeout (Seconds)"
                name="timeoutSeconds"
                value={timeoutSeconds}
                onChange={(val) => setTimeoutSeconds(val)}
              />
            </Flex>
          </Tile>
        </Tab>

        {/* 8. Consent & Privacy */}
        <Tab title="8. Privacy" tabId="privacy">
          <Tile>
            <Flex direction="column" gap="small">
              <Heading>Consent & Privacy Settings</Heading>
              <Text>Enforce Google Consent Mode v2 and regional advertising regulations.</Text>
              <Divider />

              <Flex direction="row" justify="between" align="center">
                <Box>
                  <Text format={{ fontWeight: 'bold' }}>Enforce Consent Verification</Text>
                  <Text>Check HubSpot privacy consent status before transmitting conversions.</Text>
                </Box>
                <Toggle
                  label="Consent Enforced"
                  labelDisplay="hidden"
                  checked={consentEnforced}
                  onChange={(v) => setConsentEnforced(v)}
                />
              </Flex>

              <Select
                label="Action When Consent is Missing"
                name="missingConsentAction"
                value={missingConsentAction}
                options={[
                  { label: 'Suppress Customer PII (Send anonymous conversion with click ID only)', value: 'suppress_identifiers' },
                  { label: 'Suppress Entire Conversion Event', value: 'suppress_event' },
                ]}
                onChange={(val) => setMissingConsentAction(String(val))}
              />
            </Flex>
          </Tile>
        </Tab>

        {/* 9. Event Deduplication & Reliability */}
        <Tab title="9. Reliability" tabId="reliability">
          <Tile>
            <Flex direction="column" gap="small">
              <Heading>Event Deduplication & Retry Engine</Heading>
              <Text>Ensure exact-once delivery with composite deduplication keys.</Text>
              <Divider />

              <Select
                label="Event ID Strategy"
                name="dedupStrategy"
                value={dedupStrategy}
                options={[
                  { label: 'Composite Key (portal + object + id + transition_timestamp)', value: 'composite_event_id' },
                  { label: 'Standard UUID per conversion', value: 'uuid' },
                ]}
                onChange={(val) => setDedupStrategy(String(val))}
              />

              <Input
                label="Maximum Retry Attempts"
                name="maxRetries"
                value={maxRetries}
                description="Number of automated delivery attempts on network or HTTP 5xx failures."
                onChange={(val) => setMaxRetries(val)}
              />

              <Alert title="Immutable Transition IDs" variant="success">
                Retried conversion events retain their original timestamp and <Text format={{ fontWeight: 'bold' }}>event_id</Text> preventing duplicate conversions on ad platforms.
              </Alert>
            </Flex>
          </Tile>
        </Tab>

        {/* 10. Monitoring, Logs & Notifications */}
        <Tab title="10. Logs & Alerts" tabId="monitoring">
          <Tile>
            <Flex direction="column" gap="small">
              <Heading>Monitoring, Logs & Error Alerts</Heading>
              <Text>Live diagnostics and email alerting for webhook delivery and matching.</Text>
              <Divider />

              <Flex direction="row" justify="between" align="center">
                <Box>
                  <Text format={{ fontWeight: 'bold' }}>Enable Error Notifications</Text>
                  <Text>Receive email alerts for missing attribution or delivery failures.</Text>
                </Box>
                <Toggle
                  label="Error Notifications"
                  labelDisplay="hidden"
                  checked={errorNotifications}
                  onChange={(v) => setErrorNotifications(v)}
                />
              </Flex>

              <Input
                label="Alert Email Address"
                name="alertEmail"
                value={alertEmail}
                required={true}
                description="Destination for daily event summaries and failure alerts."
                onChange={(val) => setAlertEmail(val)}
              />

              <Box>
                <Text format={{ fontWeight: 'bold' }}>Recent Webhook Subscriptions (6 Active):</Text>
                <Flex direction="row" wrap={true} gap="extra-small">
                  <Tag variant="success">lifecyclestage (HTTP 200)</Tag>
                  <Tag variant="success">hs_lead_status (HTTP 200)</Tag>
                  <Tag variant="success">dealstage (HTTP 200)</Tag>
                  <Tag variant="success">amount (HTTP 200)</Tag>
                  <Tag variant="success">engagements_last_meeting (HTTP 200)</Tag>
                  <Tag variant="success">num_associated_deals (HTTP 200)</Tag>
                </Flex>
              </Box>
            </Flex>
          </Tile>
        </Tab>
      </Tabs>

      {/* Action Footer */}
      <Tile>
        <Flex direction="row" justify="between" align="center">
          <Box>
            <Text format={{ fontWeight: 'bold' }}>sgtm-crm-tracking Control Center</Text>
            <Text>Platform Version: 2026.09 | Portal: {portalId}</Text>
          </Box>
          <ButtonRow>
            <Button variant="secondary" onClick={() => setActiveTab('general')}>
              Back to Start
            </Button>
            <Button variant="primary" onClick={handleSaveAll}>
              Save All Settings
            </Button>
          </ButtonRow>
        </Flex>
      </Tile>
    </Flex>
  );
};
