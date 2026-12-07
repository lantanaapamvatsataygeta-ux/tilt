/**
 * In-memory service catalog for the Tilt status dashboard.
 *
 * Everything in this file is deterministic so the dashboard renders the same
 * snapshot on the server and the client. No database, network calls, or
 * credentials are involved.
 */

export type ServiceStatus = "healthy" | "degraded" | "incident";
export type ServiceTier = "critical" | "standard";
export type DeploymentEnvironment = "production" | "staging";
export type DeploymentStatus = "succeeded" | "rolled_back" | "in_progress";
export type IncidentSeverity = "sev1" | "sev2" | "sev3";
export type IncidentStatus = "investigating" | "monitoring" | "resolved";

export interface ServiceRegion {
  code: string;
  location: string;
  latencyMs: number;
  status: ServiceStatus;
}

export interface UptimeDay {
  /** UTC date in YYYY-MM-DD form. */
  date: string;
  /** Percentage uptime for that day, between 0 and 100. */
  uptime: number;
}

export interface Deployment {
  id: string;
  version: string;
  commit: string;
  author: string;
  environment: DeploymentEnvironment;
  status: DeploymentStatus;
  deployedAt: string;
  durationSeconds: number;
  summary: string;
}

export interface IncidentUpdate {
  at: string;
  author: string;
  note: string;
}

export interface Incident {
  id: string;
  title: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  startedAt: string;
  resolvedAt: string | null;
  summary: string;
  latestUpdate: string;
  owner: string;
  updates: IncidentUpdate[];
}

export interface Service {
  slug: string;
  name: string;
  description: string;
  status: ServiceStatus;
  tier: ServiceTier;
  owner: string;
  oncall: string;
  version: string;
  uptime30d: number;
  slo: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  errorRate: number;
  requestsPerMinute: number;
  latencySeries: number[];
  regions: ServiceRegion[];
  uptimeHistory: UptimeDay[];
  deployments: Deployment[];
  incidents: Incident[];
  dependencies: string[];
}

export type ServiceSummary = Pick<
  Service,
  | "slug"
  | "name"
  | "description"
  | "status"
  | "tier"
  | "owner"
  | "version"
  | "uptime30d"
  | "p95LatencyMs"
  | "errorRate"
  | "requestsPerMinute"
  | "latencySeries"
  | "regions"
>;

/** The canonical "now" for the demo snapshot. */
export const SNAPSHOT_AT = "2026-11-28T14:42:00.000Z";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const SNAPSHOT_MS = Date.parse(SNAPSHOT_AT);

function hoursAgo(hours: number): string {
  return new Date(SNAPSHOT_MS - hours * HOUR_MS).toISOString();
}

function daysAgo(days: number): string {
  return new Date(SNAPSHOT_MS - days * DAY_MS).toISOString().slice(0, 10);
}

/** Small deterministic PRNG so generated history never shifts between renders. */
function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

/**
 * Generates 60 days of mostly-healthy uptime with optional dips. Override keys
 * are "days ago", so 0 is the snapshot day and 59 is the oldest day.
 */
function createUptimeHistory(
  seed: number,
  overrides: Record<number, number> = {},
): UptimeDay[] {
  const random = createRandom(seed);
  const dayCount = 60;

  return Array.from({ length: dayCount }, (_, index) => {
    const daysBack = dayCount - 1 - index;
    const jitter = 99.93 + random() * 0.069;
    const uptime = overrides[daysBack] ?? jitter;

    return {
      date: daysAgo(daysBack),
      uptime: Number(Math.min(100, uptime).toFixed(2)),
    };
  });
}

export const services: Service[] = [
  {
    slug: "auth-api",
    name: "Auth API",
    description:
      "Token issuance, session validation, and enterprise SSO for every Tilt surface.",
    status: "healthy",
    tier: "critical",
    owner: "Identity",
    oncall: "Oncall Alpha",
    version: "v4.18.2",
    uptime30d: 99.997,
    slo: 99.95,
    p50LatencyMs: 31,
    p95LatencyMs: 84,
    errorRate: 0.02,
    requestsPerMinute: 12_400,
    latencySeries: [
      72, 68, 75, 71, 66, 63, 69, 58, 61, 64, 70, 67, 72, 78, 74, 69, 65,
      62, 66, 71, 76, 81, 79, 84,
    ],
    regions: [
      { code: "iad1", location: "us-east", latencyMs: 74, status: "healthy" },
      {
        code: "fra1",
        location: "eu-central",
        latencyMs: 88,
        status: "healthy",
      },
      {
        code: "sin1",
        location: "ap-southeast",
        latencyMs: 121,
        status: "healthy",
      },
    ],
    uptimeHistory: createUptimeHistory(101, {
      29: 98.72,
      28: 99.61,
      12: 99.83,
    }),
    deployments: [
      {
        id: "dep-auth-4182",
        version: "v4.18.2",
        commit: "9f2c1ab",
        author: "Oncall Alpha",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(5.2),
        durationSeconds: 218,
        summary: "Harden refresh-token rotation for shared devices",
      },
      {
        id: "dep-auth-4181",
        version: "v4.18.1",
        commit: "41d7e09",
        author: "Oncall Bravo",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(72),
        durationSeconds: 194,
        summary: "Add per-tenant SSO metadata cache",
      },
      {
        id: "dep-auth-4180",
        version: "v4.18.0",
        commit: "c803d5f",
        author: "Oncall Charlie",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(144),
        durationSeconds: 241,
        summary: "Support OIDC back-channel logout",
      },
      {
        id: "dep-auth-4174",
        version: "v4.17.4",
        commit: "7a12bc4",
        author: "Oncall Alpha",
        environment: "production",
        status: "rolled_back",
        deployedAt: hoursAgo(264),
        durationSeconds: 486,
        summary: "Rotate signing keys without connection draining",
      },
    ],
    incidents: [
      {
        id: "inc-auth-refresh",
        title: "Refresh token rotation rejected on shared devices",
        severity: "sev2",
        status: "resolved",
        startedAt: hoursAgo(29 * 24 + 3),
        resolvedAt: hoursAgo(28 * 24 + 7),
        summary:
          "A stricter reuse window invalidated sibling refresh tokens on shared kiosk devices. Affected 0.4% of active sessions.",
        latestUpdate:
          "Reuse window restored to 120 seconds and a canary for shared-device sessions is now part of the release checklist.",
        owner: "Oncall Alpha",
        updates: [
          {
            at: hoursAgo(28 * 24 + 7),
            author: "Oncall Alpha",
            note: "Rollback confirmed healthy. Rotation and SSO callback success rates are back above 99.99%.",
          },
          {
            at: hoursAgo(28 * 24 + 11),
            author: "Oncall Bravo",
            note: "Identified the interaction between the new reuse window and kiosk session handoff.",
          },
          {
            at: hoursAgo(29 * 24 + 3),
            author: "Oncall Alpha",
            note: "Alert fired for elevated invalid_grant responses in the device authorization flow.",
          },
        ],
      },
      {
        id: "inc-auth-sso",
        title: "Elevated SSO callback latency",
        severity: "sev3",
        status: "resolved",
        startedAt: hoursAgo(12 * 24 + 5),
        resolvedAt: hoursAgo(12 * 24 + 2),
        summary:
          "Enterprise callback verification queued behind an unrelated cache rebuild. No failed logins.",
        latestUpdate:
          "Cache rebuild completed; p95 callback latency returned to 190ms.",
        owner: "Oncall Charlie",
        updates: [
          {
            at: hoursAgo(12 * 24 + 2),
            author: "Oncall Charlie",
            note: "Latency normalized after the identity cache finished warming.",
          },
          {
            at: hoursAgo(12 * 24 + 5),
            author: "Oncall Charlie",
            note: "Synthetic SSO checks exceeded the 2s warning threshold in fra1.",
          },
        ],
      },
    ],
    dependencies: [
      "Postgres · identity-primary",
      "Redis · session-cache",
      "Okta · enterprise SSO",
    ],
  },
  {
    slug: "billing-worker",
    name: "Billing Worker",
    description:
      "Usage metering, invoice assembly, and retry-safe payment capture.",
    status: "degraded",
    tier: "critical",
    owner: "Payments",
    oncall: "Oncall Delta",
    version: "v2.9.7",
    uptime30d: 99.81,
    slo: 99.9,
    p50LatencyMs: 410,
    p95LatencyMs: 1_240,
    errorRate: 1.82,
    requestsPerMinute: 860,
    latencySeries: [
      420, 460, 510, 580, 640, 720, 780, 850, 910, 980, 1010, 970, 1050, 1120,
      1080, 1150, 1210, 1180, 1240, 1290, 1260, 1320, 1280, 1240,
    ],
    regions: [
      {
        code: "iad1",
        location: "us-east",
        latencyMs: 980,
        status: "degraded",
      },
      {
        code: "fra1",
        location: "eu-central",
        latencyMs: 1_320,
        status: "degraded",
      },
    ],
    uptimeHistory: createUptimeHistory(202, {
      0: 99.31,
      1: 99.24,
      2: 99.52,
      3: 99.48,
      4: 99.71,
      5: 99.64,
      21: 99.42,
      22: 99.86,
    }),
    deployments: [
      {
        id: "dep-billing-297",
        version: "v2.9.7",
        commit: "b6d90e2",
        author: "Oncall Delta",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(33),
        durationSeconds: 312,
        summary: "Batch Stripe webhook reconciliation by account",
      },
      {
        id: "dep-billing-296",
        version: "v2.9.6",
        commit: "52ce118",
        author: "Oncall Echo",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(96),
        durationSeconds: 287,
        summary: "Retry failed invoice line-item sync",
      },
      {
        id: "dep-billing-295",
        version: "v2.9.5",
        commit: "e14b773",
        author: "Oncall Delta",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(192),
        durationSeconds: 264,
        summary: "Upgrade metering queue client to v3",
      },
      {
        id: "dep-billing-294",
        version: "v2.9.4",
        commit: "0a9f3d1",
        author: "Oncall Foxtrot",
        environment: "production",
        status: "rolled_back",
        deployedAt: hoursAgo(360),
        durationSeconds: 528,
        summary: "Enable parallel dunning jobs",
      },
    ],
    incidents: [
      {
        id: "inc-billing-provider",
        title: "Invoice provider latency spilling into retry queue",
        severity: "sev2",
        status: "monitoring",
        startedAt: hoursAgo(6),
        resolvedAt: null,
        summary:
          "Upstream invoice API p95 is above 3s, causing metering batches to back up. Writes remain durable; no invoices are lost.",
        latestUpdate:
          "Retry backlog is down 38% after reducing concurrency in fra1. Monitoring for another hour.",
        owner: "Oncall Delta",
        updates: [
          {
            at: hoursAgo(0.7),
            author: "Oncall Delta",
            note: "Retry backlog is down 38% after reducing consumer concurrency in fra1. Monitoring for another hour.",
          },
          {
            at: hoursAgo(2.5),
            author: "Oncall Delta",
            note: "Shifted retries to iad1 and paused non-critical dunning jobs.",
          },
          {
            at: hoursAgo(6),
            author: "Oncall Echo",
            note: "Invoice provider status page reports degraded writes. We are queuing with exponential backoff.",
          },
        ],
      },
      {
        id: "inc-billing-metering",
        title: "Metering lag after queue migration",
        severity: "sev3",
        status: "resolved",
        startedAt: hoursAgo(21 * 24 + 4),
        resolvedAt: hoursAgo(21 * 24 + 1),
        summary:
          "A consumer group offset reset added 14 minutes of metering lag for two tenants.",
        latestUpdate:
          "Offsets reconciled and the affected tenants were reprocessed manually.",
        owner: "Oncall Echo",
        updates: [
          {
            at: hoursAgo(21 * 24 + 1),
            author: "Oncall Echo",
            note: "Offsets reconciled; both tenants' usage is within 0.01% of the ledger.",
          },
          {
            at: hoursAgo(21 * 24 + 4),
            author: "Oncall Delta",
            note: "Metering lag alert fired at 10 minutes. No customer-facing invoice delay yet.",
          },
        ],
      },
    ],
    dependencies: [
      "Postgres · billing-ledger",
      "Stripe · payment provider",
      "SQS · retry-queue",
      "Metronome · usage metering",
    ],
  },
  {
    slug: "webhook-relay",
    name: "Webhook Relay",
    description:
      "Signed, ordered event delivery to customer HTTPS endpoints with retries.",
    status: "incident",
    tier: "critical",
    owner: "Integrations",
    oncall: "Oncall Foxtrot",
    version: "v3.12.0",
    uptime30d: 99.42,
    slo: 99.9,
    p50LatencyMs: 890,
    p95LatencyMs: 2_480,
    errorRate: 7.38,
    requestsPerMinute: 5_600,
    latencySeries: [
      620, 710, 690, 840, 910, 880, 1020, 960, 1180, 1310, 1250, 1490, 1620,
      1580, 1810, 1940, 2100, 2020, 2260, 2380, 2210, 2540, 2490, 2480,
    ],
    regions: [
      {
        code: "iad1",
        location: "us-east",
        latencyMs: 2_100,
        status: "incident",
      },
      {
        code: "ams1",
        location: "eu-west",
        latencyMs: 2_860,
        status: "incident",
      },
      {
        code: "sin1",
        location: "ap-southeast",
        latencyMs: 2_310,
        status: "degraded",
      },
    ],
    uptimeHistory: createUptimeHistory(303, {
      0: 97.94,
      1: 98.62,
      2: 99.31,
      17: 99.76,
    }),
    deployments: [
      {
        id: "dep-webhook-3120",
        version: "v3.12.0",
        commit: "f0912cd",
        author: "Oncall Foxtrot",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(2.1),
        durationSeconds: 276,
        summary: "Rebalance delivery shards across three consumers",
      },
      {
        id: "dep-webhook-3119",
        version: "v3.11.9",
        commit: "8c7ae35",
        author: "Oncall Bravo",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(72),
        durationSeconds: 233,
        summary: "Add per-destination circuit breaker",
      },
      {
        id: "dep-webhook-3118",
        version: "v3.11.8",
        commit: "2d470fa",
        author: "Oncall Foxtrot",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(144),
        durationSeconds: 198,
        summary: "Reduce signature cache TTL to 60 seconds",
      },
      {
        id: "dep-webhook-3117",
        version: "v3.11.7",
        commit: "aa63e82",
        author: "Oncall Charlie",
        environment: "staging",
        status: "rolled_back",
        deployedAt: hoursAgo(288),
        durationSeconds: 411,
        summary: "Parallelize signature verification workers",
      },
    ],
    incidents: [
      {
        id: "inc-webhook-shards",
        title: "Delivery backlog after queue shard rebalance",
        severity: "sev2",
        status: "investigating",
        startedAt: hoursAgo(0.63),
        resolvedAt: null,
        summary:
          "The 14:04 deploy moved two busy shards onto a single consumer. Delivery p95 is elevated and some destinations are seeing retries up to 8 minutes.",
        latestUpdate:
          "Consumer 3 is catching up; we are splitting the two hot shards before the next retry wave.",
        owner: "Oncall Foxtrot",
        updates: [
          {
            at: hoursAgo(0.15),
            author: "Oncall Foxtrot",
            note: "Consumer 3 is catching up; we are splitting the two hot shards before the next retry wave.",
          },
          {
            at: hoursAgo(0.45),
            author: "Oncall Bravo",
            note: "Confirmed backlog is concentrated in ams1 and correlates with the shard map change.",
          },
          {
            at: hoursAgo(0.63),
            author: "Oncall Foxtrot",
            note: "Queue depth alert at 14:04 UTC. Investigating consumer imbalance after the rolling deploy.",
          },
        ],
      },
      {
        id: "inc-webhook-signature",
        title: "Signature verification false positives on v3 payloads",
        severity: "sev3",
        status: "resolved",
        startedAt: hoursAgo(17 * 24 + 6),
        resolvedAt: hoursAgo(17 * 24 + 3),
        summary:
          "A 30-second clock skew on one relay node rejected valid signatures for a subset of v3 destinations.",
        latestUpdate:
          "Clock skew corrected and an NTP drift alert was added to the relay runbook.",
        owner: "Oncall Charlie",
        updates: [
          {
            at: hoursAgo(17 * 24 + 3),
            author: "Oncall Charlie",
            note: "All relay nodes are within 40ms of NTP. Delivery success is back to baseline.",
          },
          {
            at: hoursAgo(17 * 24 + 6),
            author: "Oncall Foxtrot",
            note: "Support escalation traced repeated 401 deliveries to one ams1 node.",
          },
        ],
      },
    ],
    dependencies: [
      "Postgres · delivery-log",
      "Redis · rate-limiter",
      "Customer endpoints · outbound HTTPS",
    ],
  },
  {
    slug: "search-indexer",
    name: "Search Indexer",
    description:
      "Streams workspace changes into the search cluster and manages aliases.",
    status: "healthy",
    tier: "standard",
    owner: "Discovery",
    oncall: "Oncall Bravo",
    version: "v3.4.0",
    uptime30d: 99.96,
    slo: 99.5,
    p50LatencyMs: 88,
    p95LatencyMs: 312,
    errorRate: 0.11,
    requestsPerMinute: 420,
    latencySeries: [
      298, 305, 288, 291, 310, 322, 317, 301, 296, 284, 292, 307, 315, 324,
      319, 308, 297, 302, 313, 328, 321, 309, 304, 312,
    ],
    regions: [
      { code: "iad1", location: "us-east", latencyMs: 280, status: "healthy" },
      {
        code: "fra1",
        location: "eu-central",
        latencyMs: 344,
        status: "healthy",
      },
    ],
    uptimeHistory: createUptimeHistory(404, {
      34: 99.12,
      35: 99.88,
    }),
    deployments: [
      {
        id: "dep-search-340",
        version: "v3.4.0",
        commit: "6b1f8a4",
        author: "Oncall Bravo",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(26),
        durationSeconds: 184,
        summary: "Add incremental reindex for renamed workspaces",
      },
      {
        id: "dep-search-339",
        version: "v3.3.9",
        commit: "cd90f27",
        author: "Oncall Alpha",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(96),
        durationSeconds: 162,
        summary: "Reduce alias swap lock duration",
      },
      {
        id: "dep-search-338",
        version: "v3.3.8",
        commit: "7be2241",
        author: "Oncall Bravo",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(216),
        durationSeconds: 207,
        summary: "Handle tombstone events during snapshot restore",
      },
      {
        id: "dep-search-337",
        version: "v3.3.7",
        commit: "19c5d68",
        author: "Oncall Echo",
        environment: "staging",
        status: "succeeded",
        deployedAt: hoursAgo(384),
        durationSeconds: 156,
        summary: "Tune bulk indexing batch size",
      },
    ],
    incidents: [
      {
        id: "inc-search-alias",
        title: "Stale index alias after blue/green swap",
        severity: "sev3",
        status: "resolved",
        startedAt: hoursAgo(34 * 24 + 5),
        resolvedAt: hoursAgo(34 * 24 + 1),
        summary:
          "One read alias lagged behind the swap, so a small set of workspace searches returned older results for 38 minutes.",
        latestUpdate:
          "Alias reconciliation completed. Added pre-swap validation for all read aliases.",
        owner: "Oncall Bravo",
        updates: [
          {
            at: hoursAgo(34 * 24 + 1),
            author: "Oncall Bravo",
            note: "Alias reconciliation completed. Added pre-swap validation for all read aliases.",
          },
          {
            at: hoursAgo(34 * 24 + 5),
            author: "Oncall Alpha",
            note: "Customer report confirmed against the fra1 read path.",
          },
        ],
      },
    ],
    dependencies: [
      "OpenSearch · primary-index",
      "S3 · document-snapshots",
      "Kafka · change-stream",
    ],
  },
  {
    slug: "media-pipeline",
    name: "Media Pipeline",
    description:
      "Upload ingestion, virus scanning, transcode fan-out, and thumbnail generation.",
    status: "degraded",
    tier: "standard",
    owner: "Media",
    oncall: "Oncall Echo",
    version: "v6.1.3",
    uptime30d: 99.87,
    slo: 99.5,
    p50LatencyMs: 1_520,
    p95LatencyMs: 4_820,
    errorRate: 0.63,
    requestsPerMinute: 190,
    latencySeries: [
      2_100, 2_450, 2_310, 2_780, 3_050, 2_940, 3_420, 3_680, 3_390, 3_910,
      4_250, 4_020, 4_460, 4_810, 4_570, 4_980, 5_210, 4_880, 5_340, 5_090,
      4_760, 5_120, 4_940, 4_820,
    ],
    regions: [
      {
        code: "iad1",
        location: "us-east",
        latencyMs: 4_200,
        status: "degraded",
      },
      {
        code: "sin1",
        location: "ap-southeast",
        latencyMs: 5_100,
        status: "degraded",
      },
      {
        code: "syd1",
        location: "ap-southeast",
        latencyMs: 5_620,
        status: "degraded",
      },
    ],
    uptimeHistory: createUptimeHistory(505, {
      0: 99.41,
      1: 99.18,
      2: 99.62,
      23: 99.27,
      24: 99.81,
    }),
    deployments: [
      {
        id: "dep-media-613",
        version: "v6.1.3",
        commit: "4e7d2b9",
        author: "Oncall Echo",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(7),
        durationSeconds: 352,
        summary: "Raise AV1 worker concurrency to 12",
      },
      {
        id: "dep-media-612",
        version: "v6.1.2",
        commit: "93bca11",
        author: "Oncall Delta",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(48),
        durationSeconds: 298,
        summary: "Add hardware fallback for HEVC previews",
      },
      {
        id: "dep-media-611",
        version: "v6.1.1",
        commit: "1f60ad7",
        author: "Oncall Echo",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(120),
        durationSeconds: 276,
        summary: "Move thumbnail retries to the priority queue",
      },
      {
        id: "dep-media-610",
        version: "v6.1.0",
        commit: "b0aa3e5",
        author: "Oncall Foxtrot",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(240),
        durationSeconds: 401,
        summary: "Upgrade ffmpeg baseline to 7.1",
      },
    ],
    incidents: [
      {
        id: "inc-media-queue",
        title: "Transcode queue depth above 45 minutes",
        severity: "sev3",
        status: "monitoring",
        startedAt: hoursAgo(2),
        resolvedAt: null,
        summary:
          "A large enterprise import is consuming most AV1 workers. Preview generation is still within SLO; long-form transcodes are delayed across all regions.",
        latestUpdate:
          "Added six burst workers in iad1 and sin1. Queue depth is falling at roughly 4 minutes per hour.",
        owner: "Oncall Echo",
        updates: [
          {
            at: hoursAgo(0.5),
            author: "Oncall Echo",
            note: "Added six burst workers in iad1 and sin1. Queue depth is falling at roughly 4 minutes per hour.",
          },
          {
            at: hoursAgo(2),
            author: "Oncall Delta",
            note: "Queue depth alert fired. Isolated to AV1 long-form profiles; thumbnails remain healthy.",
          },
        ],
      },
      {
        id: "inc-media-heic",
        title: "Thumbnail worker crash loop on HEIC uploads",
        severity: "sev3",
        status: "resolved",
        startedAt: hoursAgo(23 * 24 + 6),
        resolvedAt: hoursAgo(23 * 24 + 2),
        summary:
          "A malformed EXIF block caused workers to restart while decoding HEIC thumbnails. 214 uploads were retried successfully.",
        latestUpdate:
          "Pinned libheif build and added a decode timeout. All failed thumbnails regenerated.",
        owner: "Oncall Echo",
        updates: [
          {
            at: hoursAgo(23 * 24 + 2),
            author: "Oncall Echo",
            note: "Pinned libheif build and added a decode timeout. All failed thumbnails regenerated.",
          },
          {
            at: hoursAgo(23 * 24 + 6),
            author: "Oncall Foxtrot",
            note: "Observed restart loops on two thumbnail workers in iad1.",
          },
        ],
      },
    ],
    dependencies: [
      "S3 · source-media",
      "SQS · transcode-queue",
      "CloudFront · delivery",
      "ffmpeg workers · GPU pool",
    ],
  },
  {
    slug: "notification-bus",
    name: "Notification Bus",
    description:
      "Fan-out for email, push, and SMS notifications with per-tenant preferences.",
    status: "healthy",
    tier: "standard",
    owner: "Messaging",
    oncall: "Oncall Charlie",
    version: "v5.2.1",
    uptime30d: 99.999,
    slo: 99.9,
    p50LatencyMs: 24,
    p95LatencyMs: 96,
    errorRate: 0.03,
    requestsPerMinute: 3_270,
    latencySeries: [
      92, 88, 94, 101, 97, 89, 85, 91, 96, 99, 103, 98, 94, 90, 87, 92, 95,
      99, 104, 101, 97, 93, 91, 96,
    ],
    regions: [
      { code: "iad1", location: "us-east", latencyMs: 88, status: "healthy" },
      {
        code: "fra1",
        location: "eu-central",
        latencyMs: 112,
        status: "healthy",
      },
    ],
    uptimeHistory: createUptimeHistory(606, {
      12: 99.38,
      13: 99.92,
    }),
    deployments: [
      {
        id: "dep-notify-521",
        version: "v5.2.1",
        commit: "30f7c9b",
        author: "Oncall Charlie",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(14),
        durationSeconds: 176,
        summary: "Deduplicate push retries by collapse key",
      },
      {
        id: "dep-notify-520",
        version: "v5.2.0",
        commit: "af8e421",
        author: "Oncall Alpha",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(80),
        durationSeconds: 209,
        summary: "Add per-tenant SMS quiet hours",
      },
      {
        id: "dep-notify-519",
        version: "v5.1.9",
        commit: "7cc5d0a",
        author: "Oncall Charlie",
        environment: "production",
        status: "succeeded",
        deployedAt: hoursAgo(168),
        durationSeconds: 188,
        summary: "Cache notification preference trees",
      },
      {
        id: "dep-notify-518",
        version: "v5.1.8",
        commit: "b41e9f6",
        author: "Oncall Delta",
        environment: "staging",
        status: "succeeded",
        deployedAt: hoursAgo(300),
        durationSeconds: 164,
        summary: "Add APNs HTTP/2 connection pooling",
      },
    ],
    incidents: [
      {
        id: "inc-notify-apns",
        title: "Delayed APNs delivery to iOS 18.2 devices",
        severity: "sev2",
        status: "resolved",
        startedAt: hoursAgo(12 * 24 + 6),
        resolvedAt: hoursAgo(12 * 24 + 2),
        summary:
          "An expired APNs provider certificate caused silent retries for about 18% of iOS pushes. In-app notifications were unaffected.",
        latestUpdate:
          "Certificate rotated and delivery lag cleared. Added a 30-day expiry warning to on-call rotation.",
        owner: "Oncall Charlie",
        updates: [
          {
            at: hoursAgo(12 * 24 + 2),
            author: "Oncall Charlie",
            note: "Certificate rotated and delivery lag cleared. Added a 30-day expiry warning to on-call rotation.",
          },
          {
            at: hoursAgo(12 * 24 + 5),
            author: "Oncall Alpha",
            note: "APNs feedback stream shows expired provider token for the production key.",
          },
        ],
      },
    ],
    dependencies: [
      "Kafka · event-bus",
      "APNs · iOS push",
      "SendGrid · email",
      "Twilio · SMS",
    ],
  },
];

export function getServiceBySlug(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}

export function getServiceSummaries(): ServiceSummary[] {
  return services.map((service) => ({
    slug: service.slug,
    name: service.name,
    description: service.description,
    status: service.status,
    tier: service.tier,
    owner: service.owner,
    version: service.version,
    uptime30d: service.uptime30d,
    p95LatencyMs: service.p95LatencyMs,
    errorRate: service.errorRate,
    requestsPerMinute: service.requestsPerMinute,
    latencySeries: service.latencySeries,
    regions: service.regions,
  }));
}
