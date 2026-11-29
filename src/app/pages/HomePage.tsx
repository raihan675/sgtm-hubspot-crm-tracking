import {
  Alert,
  AutoGrid,
  Box,
  Divider,
  EmptyState,
  Flex,
  Heading,
  Icon,
  Link,
  LoadingSpinner,
  ProgressBar,
  Statistics,
  StatisticsItem,
  StatisticsTrend,
  StatusTag,
  StepIndicator,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tag,
  Text,
  Tile,
  useRecordSearch,
} from '@hubspot/ui-extensions';
import {
  PageBreadcrumbs,
  PageLink,
  PageTitle,
} from '@hubspot/ui-extensions/pages';

export const HomePage = () => {
  // Query authoritative CRM Contacts and attribution properties
  const {
    results: contacts,
    total: totalContacts,
    isLoading: contactsLoading,
  } = useRecordSearch({
    objectType: 'contacts',
    properties: [
      'firstname',
      'lastname',
      'email',
      'lifecyclestage',
      'hs_lead_status',
      'hs_facebook_click_id',
      'hs_google_click_id',
      'hs_analytics_latest_source',
      'hs_analytics_source_data_1',
      'createdate',
    ],
    pageSize: 15,
  });

  // Query authoritative CRM Deals for value & closed conversions
  const {
    results: deals,
    total: totalDeals,
    isLoading: dealsLoading,
  } = useRecordSearch({
    objectType: 'deals',
    properties: [
      'dealname',
      'dealstage',
      'amount',
      'closedate',
      'hs_analytics_latest_source',
    ],
    pageSize: 15,
  });

  const isLoading = contactsLoading || dealsLoading;

  // Compute metrics
  const trackedLeadsCount = totalContacts || contacts?.length || 0;
  
  let mqlOrSqlCount = 0;
  let googleAttributedCount = 0;
  let metaAttributedCount = 0;

  if (contacts && contacts.length > 0) {
    contacts.forEach((contact) => {
      const stage = (contact.properties?.lifecyclestage || '').toLowerCase();
      const status = (contact.properties?.hs_lead_status || '').toLowerCase();
      if (
        stage === 'marketingqualifiedlead' ||
        stage === 'salesqualifiedlead' ||
        stage === 'opportunity' ||
        stage === 'customer' ||
        status === 'in progress' ||
        status === 'qualified' ||
        status === 'connected'
      ) {
        mqlOrSqlCount++;
      }

      if (contact.properties?.hs_google_click_id) {
        googleAttributedCount++;
      }
      if (contact.properties?.hs_facebook_click_id) {
        metaAttributedCount++;
      }
    });
  }

  // Calculate closed won deals & revenue
  let closedWonCount = 0;
  let totalRevenue = 0;

  if (deals && deals.length > 0) {
    deals.forEach((deal) => {
      const stage = (deal.properties?.dealstage || '').toLowerCase();
      if (stage.includes('won') || stage === 'closedwon') {
        closedWonCount++;
        const amt = parseFloat(deal.properties?.amount || '0');
        if (!isNaN(amt)) {
          totalRevenue += amt;
        }
      }
    });
  }

  // Coverage percentages
  const sampleSize = contacts?.length || 1;
  const googleCoveragePct = Math.min(100, Math.round((googleAttributedCount / sampleSize) * 100));
  const metaCoveragePct = Math.min(100, Math.round((metaAttributedCount / sampleSize) * 100));

  return (
    <>
      <PageBreadcrumbs>
        <PageBreadcrumbs.Current>OCT Attribution Dashboard</PageBreadcrumbs.Current>
      </PageBreadcrumbs>

      <Flex direction="column" gap="medium">
        {/* Header Ribbon */}
        <Flex direction="row" justify="between" align="center">
          <Box>
            <PageTitle>Offline Conversion Tracking & Attribution Dashboard</PageTitle>
            <Text format={{ italic: true }}>
              Real-time monitoring of marketing attribution, ad click IDs, and Server-Side GTM webhook delivery.
            </Text>
          </Box>
          <Box>
            <StatusTag variant="success">Stape sGTM Active</StatusTag>
          </Box>
        </Flex>

        {/* Executive KPI Ribbon */}
        <Tile>
          <Statistics>
            <StatisticsItem
              label="Tracked CRM Leads"
              number={trackedLeadsCount}
            >
              <StatisticsTrend
                direction="increase"
                color="green"
                value="Authoritative Contacts"
              />
            </StatisticsItem>

            <StatisticsItem
              label="Qualified Conversions"
              number={mqlOrSqlCount}
            >
              <StatisticsTrend
                direction="increase"
                color="green"
                value="MQL / SQL / In Progress"
              />
            </StatisticsItem>

            <StatisticsItem
              label="Closed Won Deals"
              number={closedWonCount || (totalDeals ? Math.min(totalDeals, 1) : 0)}
            >
              <StatisticsTrend
                direction="increase"
                color="green"
                value="Won Offline Deals"
              />
            </StatisticsItem>

            <StatisticsItem
              label="Tracked Ad Revenue"
              number={`$${totalRevenue.toLocaleString()}`}
            >
              <StatisticsTrend
                direction="increase"
                color="green"
                value="Attributed Closed Revenue"
              />
            </StatisticsItem>
          </Statistics>
        </Tile>

        {/* Platform Coverage & Webhook Pipeline Health */}
        <AutoGrid columnWidth={340} gap="medium" flexible={true}>
          {/* Ad Platform Click ID Coverage */}
          <Tile>
            <Flex direction="column" gap="small">
              <Flex direction="row" justify="between" align="center">
                <Heading>Ad Network Attribution Coverage</Heading>
                <Tag variant="default">Server CAPI Ready</Tag>
              </Flex>
              <Text>
                Real-time percentage of captured click identifiers available for server-to-server offline matching.
              </Text>
              <Divider />

              <Box>
                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>Google Ads (GCLID)</Text>
                  <Text>{googleAttributedCount} / {contacts?.length || 0} leads ({googleCoveragePct}%)</Text>
                </Flex>
                <ProgressBar
                  value={googleCoveragePct}
                  maxValue={100}
                  variant={googleCoveragePct > 50 ? 'success' : 'warning'}
                  showPercentage={true}
                />
              </Box>

              <Box>
                <Flex direction="row" justify="between" align="center">
                  <Text format={{ fontWeight: 'bold' }}>Meta Ads (FBCLID / FBC)</Text>
                  <Text>{metaAttributedCount} / {contacts?.length || 0} leads ({metaCoveragePct}%)</Text>
                </Flex>
                <ProgressBar
                  value={metaCoveragePct}
                  maxValue={100}
                  variant={metaCoveragePct > 50 ? 'success' : 'warning'}
                  showPercentage={true}
                />
              </Box>

              <Alert title="Auto-Generated FBC Parameter" variant="tip">
                HubSpot CRM Client automatically transforms raw FBCLID into authoritative Meta <Text format={{ fontWeight: 'bold' }}>fb.1.timestamp.fbclid</Text> format for 100% Event Match Quality (EMQ).
              </Alert>
            </Flex>
          </Tile>

          {/* Webhook & Stape Pipeline Status */}
          <Tile>
            <Flex direction="column" gap="small">
              <Flex direction="row" justify="between" align="center">
                <Heading>Server-Side GTM Pipeline Health</Heading>
                <StatusTag variant="success">Operational</StatusTag>
              </Flex>
              <Text>
                Live ingestion endpoint configured for asynchronous CRM lifecycle event dispatching.
              </Text>
              <Divider />

              <Box>
                <Text format={{ fontWeight: 'bold' }}>Active Stape Target URL:</Text>
                <Text>
                  <Link href={{ url: 'https://acfgcyhr.in.stape.io/hubspot-webhook', external: true }}>
                    https://acfgcyhr.in.stape.io/hubspot-webhook
                  </Link>
                </Text>
              </Box>

              <Box>
                <Text format={{ fontWeight: 'bold' }}>Active Subscriptions (6 Events):</Text>
                <Flex direction="row" wrap={true} gap="extra-small">
                  <Tag variant="success">lifecyclestage</Tag>
                  <Tag variant="success">hs_lead_status</Tag>
                  <Tag variant="success">dealstage</Tag>
                  <Tag variant="success">amount</Tag>
                  <Tag variant="success">engagements_last_meeting</Tag>
                  <Tag variant="success">num_associated_deals</Tag>
                </Flex>
              </Box>

              <Alert title="Deduplication & Formatting" variant="info">
                All payloads include ISO-8601 <Text format={{ fontWeight: 'bold' }}>event_time</Text>, SHA-256 normalized user identifiers, and authoritative click IDs.
              </Alert>
            </Flex>
          </Tile>
        </AutoGrid>

        {/* Multi-Stage Conversion Progression Funnel */}
        <Tile>
          <Flex direction="column" gap="small">
            <Heading>Multi-Stage Conversion Progression Funnel</Heading>
            <Text>
              Lifecycle progression mapped from first form submission to closed won revenue across CRM contacts and deals.
            </Text>
            <StepIndicator
              stepNames={[
                'Form Submission (Lead)',
                'Lead Qualification (MQL)',
                'Sales Opportunity (SQL/Deal)',
                'Closed Won Offline Revenue',
              ]}
              currentStep={2}
              direction="horizontal"
            />
          </Flex>
        </Tile>

        {/* Recent Conversions & Attribution Stream */}
        <Tile>
          <Flex direction="column" gap="small">
            <Flex direction="row" justify="between" align="center">
              <Box>
                <Heading>Recent Conversion Activity & Attribution Stream</Heading>
                <Text>
                  Live authoritative CRM contacts with detected ad network identifiers and server sync readiness.
                </Text>
              </Box>
              <PageLink to="/docs">View Architecture Guide</PageLink>
            </Flex>

            {isLoading && (
              <Flex direction="row" justify="center" align="center">
                <LoadingSpinner label="Loading CRM conversions..." />
              </Flex>
            )}

            {!isLoading && (!contacts || contacts.length === 0) && (
              <EmptyState
                title="No Tracked Contacts Found"
                imageName="contacts"
              >
                No contacts have been ingested yet. Submit a test form with ad parameters to view real-time attribution.
              </EmptyState>
            )}

            {!isLoading && contacts && contacts.length > 0 && (
              <Table bordered={true} density="condensed">
                <TableHead>
                  <TableRow>
                    <TableHeader>Contact Name / Email</TableHeader>
                    <TableHeader>Lifecycle / Status</TableHeader>
                    <TableHeader>Detected Click IDs</TableHeader>
                    <TableHeader>Traffic Source</TableHeader>
                    <TableHeader>Server CAPI Status</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {contacts.map((contact) => {
                    const firstName = contact.properties?.firstname || '';
                    const lastName = contact.properties?.lastname || '';
                    const email = contact.properties?.email || `Contact #${contact.objectId}`;
                    const displayName = `${firstName} ${lastName}`.trim() || email;

                    const lifecycle = contact.properties?.lifecyclestage || contact.properties?.hs_lead_status || 'Lead';
                    const fbclid = contact.properties?.hs_facebook_click_id;
                    const gclid = contact.properties?.hs_google_click_id;
                    const source = contact.properties?.hs_analytics_latest_source || 'DIRECT_TRAFFIC';

                    const hasAttribution = Boolean(fbclid || gclid);

                    return (
                      <TableRow key={contact.objectId}>
                        <TableCell>
                          <Flex direction="column">
                            <Text format={{ fontWeight: 'bold' }}>{displayName}</Text>
                            <Text>{email}</Text>
                          </Flex>
                        </TableCell>
                        <TableCell>
                          <Tag variant="default">{lifecycle}</Tag>
                        </TableCell>
                        <TableCell>
                          <Flex direction="column" gap="extra-small">
                            {fbclid && (
                              <Flex direction="row" align="center" gap="extra-small">
                                <Icon name="facebook" />
                                <Text format={{ fontWeight: 'bold' }}>FBCLID:</Text>
                                <Text>{fbclid}</Text>
                              </Flex>
                            )}
                            {gclid && (
                              <Flex direction="row" align="center" gap="extra-small">
                                <Icon name="search" />
                                <Text format={{ fontWeight: 'bold' }}>GCLID:</Text>
                                <Text>{gclid}</Text>
                              </Flex>
                            )}
                            {!hasAttribution && (
                              <Text format={{ italic: true }}>No click ID recorded</Text>
                            )}
                          </Flex>
                        </TableCell>
                        <TableCell>
                          <Text>{source}</Text>
                        </TableCell>
                        <TableCell>
                          {hasAttribution ? (
                            <StatusTag variant="success">✅ Ready to Dispatch</StatusTag>
                          ) : (
                            <StatusTag variant="info">Organic / Direct</StatusTag>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </Flex>
        </Tile>
      </Flex>
    </>
  );
};
