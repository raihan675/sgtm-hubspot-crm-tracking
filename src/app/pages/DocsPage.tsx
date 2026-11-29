import {
  Alert,
  Box,
  Divider,
  Flex,
  Heading,
  Icon,
  Link,
  List,
  StatusTag,
  Text,
  Tile,
} from '@hubspot/ui-extensions';
import {
  PageBreadcrumbs,
  PageLink,
  PageTitle,
} from '@hubspot/ui-extensions/pages';

export const DocsPage = () => {
  return (
    <>
      <PageBreadcrumbs>
        <PageBreadcrumbs.PageLink to="/">OCT Attribution Dashboard</PageBreadcrumbs.PageLink>
        <PageBreadcrumbs.Current>Documentation & Architecture</PageBreadcrumbs.Current>
      </PageBreadcrumbs>

      <Flex direction="column" gap="medium">
        <Flex direction="row" justify="between" align="center">
          <Box>
            <PageTitle>Offline Conversion Tracking (OCT) Architecture Guide</PageTitle>
            <Text format={{ italic: true }}>
              Technical specifications for HubSpot CRM &rarr; Server-Side Google Tag Manager (sGTM) &rarr; Ad Network CAPIs.
            </Text>
          </Box>
          <PageLink to="/">Back to Dashboard</PageLink>
        </Flex>

        {/* Core Architecture */}
        <Tile>
          <Flex direction="column" gap="small">
            <Heading>1. End-to-End Data Pipeline Architecture</Heading>
            <Text>
              The system eliminates client-side ad blocker losses and attribution gaps by routing high-value CRM conversion events asynchronously through Server-Side GTM on Stape.io directly into Google Ads, Meta Conversions API (CAPI), and ChatGPT Ads.
            </Text>
            <Divider />

            <List>
              <Text>
                <Text format={{ fontWeight: 'bold' }}>1. Authoritative Capture:</Text> First-touch and last-touch advertising identifiers (<Text format={{ fontWeight: 'bold' }}>gclid, fbclid, chatgpt_click_id</Text>) are ingested directly into HubSpot CRM contact properties.
              </Text>
              <Text>
                <Text format={{ fontWeight: 'bold' }}>2. HubSpot Webhook Subscriptions:</Text> Six high-priority CRM lifecycle hooks monitor state transitions in real time and POST JSON payloads to Stape sGTM.
              </Text>
              <Text>
                <Text format={{ fontWeight: 'bold' }}>3. Server-Side Normalization (sGTM):</Text> Incoming payloads are claimed by the custom HubSpot CRM Client, which hashes PII (SHA-256) and formats click IDs according to network guidelines.
              </Text>
              <Text>
                <Text format={{ fontWeight: 'bold' }}>4. Multi-Platform Conversion Dispatch:</Text> Parallel tags fire server-to-server to Meta CAPI, Google Ads Offline API, and LinkedIn Conversion API with verified deduplication keys.
              </Text>
            </List>
          </Flex>
        </Tile>

        {/* Ad Platform Formatting Rules */}
        <Tile>
          <Flex direction="column" gap="small">
            <Heading>2. Meta & Google Advertising Match Requirements</Heading>
            <Text>
              To ensure 9.0+ Event Match Quality (EMQ) on Meta and 100% conversion acceptance in Google Ads, payloads strictly conform to authoritative specifications:
            </Text>
            <Divider />

            <Box>
              <Text format={{ fontWeight: 'bold' }}>Meta FBC Cookie Parameter:</Text>
              <Text>
                Format: <Text format={{ fontWeight: 'bold' }}>fb.1.1795357927882.octtesting123</Text> (where 1 is index, second value is Unix creation timestamp in ms, and third is raw FBCLID).
              </Text>
            </Box>

            <Box>
              <Text format={{ fontWeight: 'bold' }}>Google Ads GCLID Parameter:</Text>
              <Text>
                Format: Raw alphanumeric string (e.g. <Text format={{ fontWeight: 'bold' }}>octgadstest123</Text>) mapped directly to <Text format={{ fontWeight: 'bold' }}>gclid</Text> in the Google Ads Conversion Tag.
              </Text>
            </Box>

            <Alert title="Automatic Deduplication" variant="success">
              Each conversion event carries an immutable <Text format={{ fontWeight: 'bold' }}>event_id</Text> composite key derived from the CRM object ID and transition timestamp, preventing duplicate offline conversions.
            </Alert>
          </Flex>
        </Tile>

        {/* Webhook Endpoints & Diagnostics */}
        <Tile>
          <Flex direction="column" gap="small">
            <Heading>3. Active Webhook Configuration</Heading>
            <Text>
              Configured webhooks dispatch payloads with zero latency to the Stape cluster:
            </Text>
            <Divider />

            <Flex direction="row" align="center" gap="small">
              <Icon name="link" />
              <Text format={{ fontWeight: 'bold' }}>Webhook Ingestion Path:</Text>
              <Link href={{ url: 'https://acfgcyhr.in.stape.io/hubspot-webhook', external: true }}>
                https://acfgcyhr.in.stape.io/hubspot-webhook
              </Link>
            </Flex>

            <Flex direction="row" align="center" gap="small">
              <Icon name="checkCircle" />
              <Text format={{ fontWeight: 'bold' }}>Active Property Subscriptions:</Text>
              <StatusTag variant="success">lifecyclestage</StatusTag>
              <StatusTag variant="success">hs_lead_status</StatusTag>
              <StatusTag variant="success">dealstage</StatusTag>
              <StatusTag variant="success">amount</StatusTag>
            </Flex>
          </Flex>
        </Tile>
      </Flex>
    </>
  );
};
