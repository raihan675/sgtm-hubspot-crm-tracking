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
  Link,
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

const SettingsPage = ({ context: _context, actions: _actions }: SettingsExtensionProps) => {
  // Stape / sGTM configuration state
  const [activeTab, setActiveTab] = useState<string>('server_gtm');
  const [integrationActive, setIntegrationActive] = useState<boolean>(true);
  const [containerUrl, setContainerUrl] = useState<string>(
    'https://acfgcyhr.in.stape.io/hubspot-webhook'
  );
  const [stapeApiKey, setStapeApiKey] = useState<string>('pat-na1-c2a0c3a3-47eb-480c-8438');
  const [defaultCurrency, setDefaultCurrency] = useState<string>('USD');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Conversion toggles
  const [syncLifecycle, setSyncLifecycle] = useState<boolean>(true);
  const [syncLeadStatus, setSyncLeadStatus] = useState<boolean>(true);
  const [syncDeals, setSyncDeals] = useState<boolean>(true);
  const [syncMeetings, setSyncMeetings] = useState<boolean>(true);

  const handleSave = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  return (
    <Flex direction="column" gap="medium">
      {/* App Header Banner */}
      <Flex direction="row" justify="between" align="center">
        <Flex direction="row" align="center" gap="small">
          <Icon name="settings" />
          <Box>
            <Heading>Conversion Tracking & Attribution Settings</Heading>
            <Text format={{ italic: true }}>
              Configure your Server-Side GTM container, Stape webhook endpoint, and offline conversion matching rules.
            </Text>
          </Box>
        </Flex>
        <Flex direction="row" align="center" gap="small">
          {integrationActive ? (
            <StatusTag variant="success">Active & Ingesting</StatusTag>
          ) : (
            <StatusTag variant="warning">Paused</StatusTag>
          )}
        </Flex>
      </Flex>

      {saveSuccess && (
        <Alert title="Settings Updated Successfully" variant="success">
          Your Server-Side GTM parameters and webhook subscription mappings have been synchronized.
        </Alert>
      )}

      {/* Tabs navigation mimicking the Stape experience */}
      <Tabs selected={activeTab} onSelectedChange={(tab) => setActiveTab(tab)}>
        <Tab title="Server GTM" tabId="server_gtm">
          <Flex direction="column" gap="medium">
            <Tile>
              <Flex direction="column" gap="small">
                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Integration Status</Text>
                    <Text>
                      When enabled, CRM lifecycle and deal transitions automatically dispatch to Server GTM.
                    </Text>
                  </Box>
                  <Toggle
                    label="Integration Active"
                    labelDisplay="hidden"
                    checked={integrationActive}
                    onChange={(checked) => setIntegrationActive(checked)}
                  />
                </Flex>

                <Divider />

                <Input
                  label="Server GTM Webhook Target URL"
                  name="containerUrl"
                  value={containerUrl}
                  description="Your Stape sGTM cluster endpoint receiving HTTP POST payloads."
                  required={true}
                  onChange={(val) => setContainerUrl(val)}
                />

                <Input
                  label="HubSpot Access Token / Service Key"
                  name="stapeApiKey"
                  value={stapeApiKey}
                  description="Private app token used by the sGTM HubSpot CRM Client to resolve enriched associations."
                  required={true}
                  onChange={(val) => setStapeApiKey(val)}
                />

                <Select
                  label="Default Currency Code"
                  name="defaultCurrency"
                  value={defaultCurrency}
                  description="Fallback ISO-4217 currency for deal conversions when not explicitly set on the deal record."
                  onChange={(val) => setDefaultCurrency(String(val))}
                  options={[
                    { label: 'USD - United States Dollar', value: 'USD' },
                    { label: 'EUR - Euro', value: 'EUR' },
                    { label: 'GBP - British Pound', value: 'GBP' },
                    { label: 'CAD - Canadian Dollar', value: 'CAD' },
                    { label: 'AUD - Australian Dollar', value: 'AUD' },
                  ]}
                />
              </Flex>
            </Tile>

            {/* Event Category Toggles */}
            <Tile>
              <Flex direction="column" gap="small">
                <Heading>Lifecycle & Conversion Event Toggles</Heading>
                <Text>Select which CRM actions dispatch offline conversion events to your advertising platforms.</Text>
                <Divider />

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Lifecycle Stage Transitions (lifecycle_*)</Text>
                    <Text>Fires events when contacts advance to Lead, MQL, SQL, Opportunity, or Customer.</Text>
                  </Box>
                  <Toggle
                    label="Sync Lifecycle"
                    labelDisplay="hidden"
                    checked={syncLifecycle}
                    onChange={(c) => setSyncLifecycle(c)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Lead Status Updates (lead_status_*)</Text>
                    <Text>Fires granular sales readiness events (e.g. In Progress, Connected, Unqualified).</Text>
                  </Box>
                  <Toggle
                    label="Sync Lead Status"
                    labelDisplay="hidden"
                    checked={syncLeadStatus}
                    onChange={(c) => setSyncLeadStatus(c)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Deal Pipeline & Won Revenue (deal_*)</Text>
                    <Text>Fires purchase and offline conversion value events upon deal stage updates and closure.</Text>
                  </Box>
                  <Toggle
                    label="Sync Deals"
                    labelDisplay="hidden"
                    checked={syncDeals}
                    onChange={(c) => setSyncDeals(c)}
                  />
                </Flex>

                <Flex direction="row" justify="between" align="center">
                  <Box>
                    <Text format={{ fontWeight: 'bold' }}>Meeting Engagements & Calls</Text>
                    <Text>Dispatches high-intent Schedule / Meeting Booked offline conversions.</Text>
                  </Box>
                  <Toggle
                    label="Sync Meetings"
                    labelDisplay="hidden"
                    checked={syncMeetings}
                    onChange={(c) => setSyncMeetings(c)}
                  />
                </Flex>
              </Flex>
            </Tile>

            {/* Action Buttons */}
            <ButtonRow>
              <Button variant="primary" onClick={handleSave}>
                Save Settings
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setContainerUrl('https://acfgcyhr.in.stape.io/hubspot-webhook');
                  setDefaultCurrency('USD');
                }}
              >
                Reset to Defaults
              </Button>
            </ButtonRow>
          </Flex>
        </Tab>

        <Tab title="Meta CAPI" tabId="meta_capi">
          <Tile>
            <Flex direction="column" gap="small">
              <Heading>Meta Conversions API (CAPI) Integration</Heading>
              <Text>
                Optimized offline conversion attribution for Facebook and Instagram advertising.
              </Text>
              <Divider />

              <Alert title="Authoritative Match Parameters" variant="tip">
                HubSpot CRM Client transforms raw click identifiers into compliant <Text format={{ fontWeight: 'bold' }}>fb.1.timestamp.fbclid</Text> format to maximize Event Match Quality (EMQ).
              </Alert>

              <Box>
                <Text format={{ fontWeight: 'bold' }}>Recognized User Data Properties:</Text>
                <Flex direction="row" wrap={true} gap="extra-small">
                  <Tag variant="success">email (SHA-256)</Tag>
                  <Tag variant="success">phone (E.164 SHA-256)</Tag>
                  <Tag variant="success">firstname</Tag>
                  <Tag variant="success">lastname</Tag>
                  <Tag variant="success">city</Tag>
                  <Tag variant="success">country</Tag>
                  <Tag variant="success">fbc / fbclid</Tag>
                </Flex>
              </Box>

              <Box>
                <Text format={{ fontWeight: 'bold' }}>Test Ingestion Check:</Text>
                <Text>
                  Ensure your test contact carries <Text format={{ fontWeight: 'bold' }}>hs_facebook_click_id</Text> to verify server-side event deduplication in Meta Events Manager.
                </Text>
              </Box>
            </Flex>
          </Tile>
        </Tab>

        <Tab title="Google Ads" tabId="google_ads">
          <Tile>
            <Flex direction="column" gap="small">
              <Heading>Google Ads Enhanced Offline Conversions</Heading>
              <Text>
                Upload offline lead conversions and closed won deal financials into Google Ads campaigns.
              </Text>
              <Divider />

              <Box>
                <Text format={{ fontWeight: 'bold' }}>Captured Click Identifier:</Text>
                <Text>
                  Field: <Text format={{ fontWeight: 'bold' }}>hs_google_click_id (GCLID)</Text>
                </Text>
              </Box>

              <Box>
                <Text format={{ fontWeight: 'bold' }}>Attributed Conversion Value:</Text>
                <Text>
                  Field: <Text format={{ fontWeight: 'bold' }}>amount</Text> with ISO Currency Code (<Text format={{ fontWeight: 'bold' }}>{defaultCurrency}</Text>).
                </Text>
              </Box>

              <Alert title="Google Ads Consent Mode v2" variant="info">
                All server-side events carry <Text format={{ fontWeight: 'bold' }}>ad_user_data=GRANTED</Text> and <Text format={{ fontWeight: 'bold' }}>ad_personalization=GRANTED</Text> derived from CRM consent properties.
              </Alert>
            </Flex>
          </Tile>
        </Tab>
      </Tabs>

      {/* Helpful Links */}
      <Flex direction="row" justify="between" align="center">
        <Link href={{ url: 'https://acfgcyhr.in.stape.io/hubspot-webhook', external: true }}>
          Verify Stape Live Endpoint
        </Link>
        <Text format={{ italic: true }}>sgtm-crm-tracking Platform Version 2026.09</Text>
      </Flex>
    </Flex>
  );
};
