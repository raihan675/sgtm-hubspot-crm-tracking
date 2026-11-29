import {
  CrmContext,
  ExtensionPointApiActions,
  Flex,
  Box,
  Heading,
  Text,
  Tile,
  Divider,
  StatusTag,
  Tag,
  Button,
  LoadingSpinner,
  Alert,
  DescriptionList,
  DescriptionListItem,
} from '@hubspot/ui-extensions';
import { hubspot } from '@hubspot/ui-extensions';
import { useCrmProperties } from '@hubspot/ui-extensions/crm';

interface CrmExtensionProps {
  context: CrmContext;
  actions: ExtensionPointApiActions<'crm.record.tab'>;
}

const TRACKED_PROPERTIES = [
  // Meta / Facebook
  'hs_facebook_click_id',
  'facebook_click_id',
  'fbclid',
  'fbc',
  'fbp',
  'hs_facebook_ad_lead_id',
  // Google Ads
  'hs_google_click_id',
  'google_click_id',
  'gclid',
  'gbraid',
  'wbraid',
  'dclid',
  // OpenAI / ChatGPT
  'hs_chatgpt_click_id',
  // TikTok Ads
  'hs_tiktok_click_id',
  'ttp',
  // LinkedIn Ads
  'hs_linkedin_click_id',
  // Microsoft / Bing Ads
  'hs_bing_click_id',
  // Web Traffic & UTMs
  'hs_analytics_source',
  'hs_analytics_source_data_1',
  'hs_analytics_source_data_2',
  'hs_analytics_first_url',
  'hs_analytics_last_url',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  // CRM Lifecycle & Progression
  'lifecyclestage',
  'hs_lead_status',
  'createdate',
  'first_conversion_date',
  'recent_conversion_date',
  // Deal Specific (when viewed on deal records)
  'dealname',
  'amount',
  'dealstage',
  'pipeline',
  'closedate'
];

hubspot.extend<'crm.record.tab'>(({ context, actions }: CrmExtensionProps) => (
  <AttributionCard _context={context} _actions={actions} />
));

interface AttributionCardInternalProps {
  _context: CrmContext;
  _actions: ExtensionPointApiActions<'crm.record.tab'>;
}

const AttributionCard = ({ _context, _actions }: AttributionCardInternalProps) => {
  const { properties, error, isLoading, isRefetching, refetch } = useCrmProperties(TRACKED_PROPERTIES);

  if (isLoading) {
    return (
      <Flex direction="column" align="center" justify="center" gap="medium">
        <LoadingSpinner label="Loading attribution signals & click identifiers..." />
        <Text variant="microcopy">Loading attribution signals & click identifiers...</Text>
      </Flex>
    );
  }

  if (error) {
    return (
      <Alert title="Unable to load attribution data" variant="error">
        <Text>{error.message || 'Error communicating with HubSpot CRM properties.'}</Text>
      </Alert>
    );
  }

  const props = properties || {};

  // Resolve click identifiers
  const fbclid = props.hs_facebook_click_id || props.facebook_click_id || props.fbclid || '';
  const fbc = props.fbc || '';
  const fbp = props.fbp || '';
  const metaLeadId = props.hs_facebook_ad_lead_id || '';

  const gclid = props.hs_google_click_id || props.google_click_id || props.gclid || '';
  const gbraid = props.gbraid || '';
  const wbraid = props.wbraid || '';

  const chatgptClickId = props.hs_chatgpt_click_id || '';
  const tiktokClickId = props.hs_tiktok_click_id || '';
  const linkedinClickId = props.hs_linkedin_click_id || '';
  const bingClickId = props.hs_bing_click_id || '';

  const trafficSource = props.hs_analytics_source || 'Unknown';
  const drillDown1 = props.hs_analytics_source_data_1 || '';
  const drillDown2 = props.hs_analytics_source_data_2 || '';
  const landingPage = props.hs_analytics_first_url || props.hs_analytics_last_url || '';

  const utmSource = props.utm_source || '';
  const utmMedium = props.utm_medium || '';
  const utmCampaign = props.utm_campaign || '';

  // Calculate readiness status
  const hasMeta = !!(fbclid || fbc);
  const hasGoogle = !!(gclid || gbraid || wbraid);
  const hasChatGpt = !!chatgptClickId;

  return (
    <Flex direction="column" gap="medium">
      {/* 1. Header with Refresh */}
      <Flex justify="between" align="center">
        <Box>
          <Heading>Offline Attribution & Tracking</Heading>
          <Text variant="microcopy">
            Authoritative click IDs & signals captured for Server-Side GTM & Ad CAPI
          </Text>
        </Box>
        <Button
          onClick={() => refetch()}
          size="small"
        >
          {isRefetching ? 'Refreshing...' : 'Refresh'}
        </Button>
      </Flex>

      <Divider />

      {/* 2. Platform Readiness Badges */}
      <Box>
        <Text format={{ fontWeight: 'bold' }}>Ad Platform Sync Readiness</Text>
        <Flex gap="small" wrap="wrap">
          {hasGoogle ? (
            <StatusTag variant="success">Google Ads: Ready ({gclid ? 'GCLID' : 'App Click'})</StatusTag>
          ) : (
            <StatusTag variant="warning">Google Ads: Missing GCLID</StatusTag>
          )}

          {hasMeta ? (
            <StatusTag variant="success">Meta CAPI: Ready ({fbclid ? 'FBCLID' : 'FBC Cookie'})</StatusTag>
          ) : (
            <StatusTag variant="warning">Meta CAPI: Missing FBCLID</StatusTag>
          )}

          {hasChatGpt && (
            <StatusTag variant="info">ChatGPT Ads: Detected</StatusTag>
          )}

          {tiktokClickId && (
            <StatusTag variant="info">TikTok: Ready (TTCLID)</StatusTag>
          )}

          {linkedinClickId && (
            <StatusTag variant="info">LinkedIn: Ready</StatusTag>
          )}

          {bingClickId && (
            <StatusTag variant="info">Bing: Ready</StatusTag>
          )}
        </Flex>
      </Box>

      {/* 3. Detailed Attribution Signals */}
      <Tile>
        <Heading>Captured Click Identifiers</Heading>
        <DescriptionList>
          <DescriptionListItem label="Facebook Click ID (fbclid)">
            {fbclid ? (
              <Flex gap="extra-small" align="center">
                <Text format={{ fontWeight: 'bold' }}>{fbclid}</Text>
                <Tag variant="success">Authoritative</Tag>
              </Flex>
            ) : (
              <Text variant="microcopy">Not detected</Text>
            )}
          </DescriptionListItem>

          <DescriptionListItem label="Meta Cookie (fbc)">
            {fbc ? (
              <Text>{fbc}</Text>
            ) : fbclid ? (
              <Text variant="microcopy">Generated by sGTM using Contact Create Date</Text>
            ) : (
              <Text variant="microcopy">None</Text>
            )}
          </DescriptionListItem>

          {fbp && (
            <DescriptionListItem label="Meta Browser Cookie (fbp)">
              <Text>{fbp}</Text>
            </DescriptionListItem>
          )}

          {metaLeadId && (
            <DescriptionListItem label="Meta Lead ID">
              <Text>{metaLeadId}</Text>
            </DescriptionListItem>
          )}

          <DescriptionListItem label="Google Click ID (gclid)">
            {gclid ? (
              <Flex gap="extra-small" align="center">
                <Text format={{ fontWeight: 'bold' }}>{gclid}</Text>
                <Tag variant="success">Authoritative</Tag>
              </Flex>
            ) : (
              <Text variant="microcopy">Not detected</Text>
            )}
          </DescriptionListItem>

          {(gbraid || wbraid) && (
            <DescriptionListItem label="Google App/Web Click (GBRAID / WBRAID)">
              <Text>{gbraid || wbraid}</Text>
            </DescriptionListItem>
          )}

          {chatgptClickId && (
            <DescriptionListItem label="ChatGPT Click ID">
              <Text format={{ fontWeight: 'bold' }}>{chatgptClickId}</Text>
            </DescriptionListItem>
          )}
        </DescriptionList>
      </Tile>

      {/* 4. Traffic & Campaign Attribution */}
      <Tile>
        <Heading>Traffic Origin & Campaign</Heading>
        <DescriptionList>
          <DescriptionListItem label="Original Traffic Source">
            <Text format={{ fontWeight: 'bold' }}>{trafficSource}</Text>
          </DescriptionListItem>

          {drillDown1 && (
            <DescriptionListItem label="Drill-down 1">
              <Text>{drillDown1}</Text>
            </DescriptionListItem>
          )}

          {drillDown2 && (
            <DescriptionListItem label="Drill-down 2">
              <Text>{drillDown2}</Text>
            </DescriptionListItem>
          )}

          {utmSource && (
            <DescriptionListItem label="UTM Source / Medium">
              <Text>{utmSource} / {utmMedium || 'none'}</Text>
            </DescriptionListItem>
          )}

          {utmCampaign && (
            <DescriptionListItem label="UTM Campaign">
              <Text>{utmCampaign}</Text>
            </DescriptionListItem>
          )}

          {landingPage && (
            <DescriptionListItem label="First / Landing Page">
              <Text variant="microcopy">{landingPage}</Text>
            </DescriptionListItem>
          )}
        </DescriptionList>
      </Tile>

      {/* 5. CRM Journey Details */}
      <Tile>
        <Heading>Lifecycle & Deal Pipeline</Heading>
        <DescriptionList>
          {props.lifecyclestage && (
            <DescriptionListItem label="Lifecycle Stage">
              <Tag variant="default">{props.lifecyclestage}</Tag>
            </DescriptionListItem>
          )}

          {props.hs_lead_status && (
            <DescriptionListItem label="Lead Status">
              <Tag variant="default">{props.hs_lead_status}</Tag>
            </DescriptionListItem>
          )}

          {props.createdate && (
            <DescriptionListItem label="Contact Created">
              <Text>{props.createdate}</Text>
            </DescriptionListItem>
          )}

          {props.dealname && (
            <DescriptionListItem label="Deal Name">
              <Text format={{ fontWeight: 'bold' }}>{props.dealname}</Text>
            </DescriptionListItem>
          )}

          {props.amount && (
            <DescriptionListItem label="Deal Amount">
              <Text format={{ fontWeight: 'bold' }}>{props.amount}</Text>
            </DescriptionListItem>
          )}

          {props.dealstage && (
            <DescriptionListItem label="Deal Stage">
              <Tag variant="success">{props.dealstage}</Tag>
            </DescriptionListItem>
          )}
        </DescriptionList>
      </Tile>
    </Flex>
  );
};
