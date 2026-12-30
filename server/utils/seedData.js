/**
 * Development-only seed script for CloudOps.
 * Usage:
 *   npm run seed          -> seeds demo admin, developer, and 12 realistic incidents
 *   npm run seed:destroy  -> removes seeded data
 *
 * SECURITY WARNING: Change all demo passwords before any staging/production deployment.
 */
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Incident = require('../models/Incident');

const daysAgo = (days, hoursOffset = 0) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000 - hoursOffset * 60 * 60 * 1000);

const seedData = async () => {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to run demo seed script in production environment.');
    process.exit(1);
  }

  await connectDB();

  if (process.argv.includes('-d')) {
    await Incident.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared all Users and Incidents collections.');
    await disconnectDB();
    return;
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@cloudops.dev';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeAdmin!123';
  const devEmail = process.env.SEED_DEV_EMAIL || 'developer@cloudops.dev';
  const devPassword = process.env.SEED_DEV_PASSWORD || 'ChangeMeDev!123';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'Priya Nair',
      email: adminEmail,
      password: adminPassword,
      role: 'ADMIN',
      department: 'Site Reliability Engineering',
      jobTitle: 'Principal SRE Lead',
    });
  }

  let developer = await User.findOne({ email: devEmail });
  if (!developer) {
    developer = await User.create({
      name: 'Arjun Mehta',
      email: devEmail,
      password: devPassword,
      role: 'DEVELOPER',
      department: 'Platform Engineering',
      jobTitle: 'Senior Cloud Engineer',
    });
  }

  const sampleIncidents = [
    {
      incidentKey: 'INC-1001',
      title: 'Primary PostgreSQL cluster experiencing high write latency',
      description:
        'P99 write latency on prod-pg-primary-01 spiked from 12ms to 1,450ms in us-east-1. Connection pool saturation reported by checkout and billing microservices.',
      category: 'Database',
      priority: 'CRITICAL',
      status: 'IN_PROGRESS',
      environment: 'Production',
      affectedService: 'rds-postgres-prod',
      assignedTo: admin._id,
      createdBy: developer._id,
      resolutionNotes:
        'Identified unindexed migration query blocking autovacuum. Terminated long-running session and preparing hotfix index rollout.',
      createdAt: daysAgo(1, 3),
      updatedAt: daysAgo(0, 4),
    },
    {
      incidentKey: 'INC-1002',
      title: 'API Gateway returning intermittent 502 Bad Gateway responses',
      description:
        'Approximately 4.2% of external HTTPS requests through api-gw-edge-prod are returning HTTP 502 errors during peak traffic windows.',
      category: 'API Gateway',
      priority: 'CRITICAL',
      status: 'OPEN',
      environment: 'Production',
      affectedService: 'edge-api-gateway',
      assignedTo: admin._id,
      createdBy: admin._id,
      resolutionNotes: '',
      createdAt: daysAgo(0, 5),
      updatedAt: daysAgo(0, 2),
    },
    {
      incidentKey: 'INC-1003',
      title: 'Kubernetes worker nodes failing readiness probes in EKS pool',
      description:
        'Three nodes in eks-worker-group-b transitioned to NotReady after container runtime memory pressure crossed 92%. Pods are rescheduling slowly.',
      category: 'Kubernetes',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      environment: 'Production',
      affectedService: 'eks-prod-cluster',
      assignedTo: developer._id,
      createdBy: admin._id,
      resolutionNotes:
        'Drained affected nodes and increased kubelet memory eviction threshold. Scaling node group capacity by +2 instances.',
      createdAt: daysAgo(2, 6),
      updatedAt: daysAgo(1, 2),
    },
    {
      incidentKey: 'INC-1004',
      title: 'TLS certificate expiration alert for internal webhook ingress',
      description:
        'Monitoring triggered a 7-day warning for hooks.internal.cloudops.dev. Cert-manager automatic renewal failed due to DNS-01 challenge timeout.',
      category: 'Security',
      priority: 'HIGH',
      status: 'OPEN',
      environment: 'Production',
      affectedService: 'cert-manager-ingress',
      assignedTo: developer._id,
      createdBy: developer._id,
      resolutionNotes: '',
      createdAt: daysAgo(1, 10),
      updatedAt: daysAgo(1, 5),
    },
    {
      incidentKey: 'INC-1005',
      title: 'Redis cache eviction spike on session cluster',
      description:
        'Evicted keys counter surged above 18k/min following release v2.14.0. Cache hit ratio dropped from 97.4% to 81.2%.',
      category: 'Compute',
      priority: 'HIGH',
      status: 'RESOLVED',
      environment: 'Production',
      affectedService: 'redis-session-cluster',
      assignedTo: developer._id,
      createdBy: admin._id,
      resolutionNotes:
        'Fixed missing TTL on transient telemetry keys in auth-service v2.14.1 and flushed stale entries. Hit ratio restored to 97.8%.',
      createdAt: daysAgo(5, 4),
      updatedAt: daysAgo(4, 20),
      resolvedAt: daysAgo(4, 20),
    },
    {
      incidentKey: 'INC-1006',
      title: 'Cross-AZ VPC peering packet loss exceeding SLA threshold',
      description:
        'Synthetic probes detected 1.8% packet loss between ap-south-1a and ap-south-1b impacting synchronous replica heartbeats.',
      category: 'Networking',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      environment: 'Production',
      affectedService: 'vpc-peering-ap-south',
      assignedTo: admin._id,
      createdBy: developer._id,
      resolutionNotes: 'Opened support case with cloud provider and rerouted non-critical batch traffic.',
      createdAt: daysAgo(3, 8),
      updatedAt: daysAgo(2, 1),
    },
    {
      incidentKey: 'INC-1007',
      title: 'Object storage lifecycle policy delayed archival of raw logs',
      description:
        'S3-compatible bucket cloudops-audit-logs has 2.4 TB of objects past 90-day retention not yet transitioned to cold tier.',
      category: 'Storage',
      priority: 'LOW',
      status: 'OPEN',
      environment: 'Production',
      affectedService: 'audit-object-storage',
      assignedTo: null,
      createdBy: admin._id,
      resolutionNotes: '',
      createdAt: daysAgo(4, 12),
      updatedAt: daysAgo(4, 12),
    },
    {
      incidentKey: 'INC-1008',
      title: 'GitHub Actions deployment pipeline failing on Docker layer push',
      description:
        'CI/CD workflow build-and-push-api exited with HTTP 413 Payload Too Large when pushing multi-arch image layers to container registry.',
      category: 'CI/CD',
      priority: 'MEDIUM',
      status: 'RESOLVED',
      environment: 'Staging',
      affectedService: 'ci-registry-pipeline',
      assignedTo: developer._id,
      createdBy: developer._id,
      resolutionNotes:
        'Cleaned up obsolete build cache layers and enabled multi-stage Docker build reducing image size from 1.9 GB to 280 MB.',
      createdAt: daysAgo(7, 3),
      updatedAt: daysAgo(6, 22),
      resolvedAt: daysAgo(6, 22),
    },
    {
      incidentKey: 'INC-1009',
      title: 'Prometheus scrape target timeouts on payment-worker pods',
      description:
        'Metrics endpoint /metrics taking over 10 seconds to respond under load, causing gaps in Grafana alerting dashboards.',
      category: 'Monitoring',
      priority: 'MEDIUM',
      status: 'RESOLVED',
      environment: 'Production',
      affectedService: 'prometheus-stack',
      assignedTo: admin._id,
      createdBy: developer._id,
      resolutionNotes:
        'Removed unbounded user_id histogram labels that caused high cardinality. Scrape duration dropped below 120ms.',
      createdAt: daysAgo(9, 2),
      updatedAt: daysAgo(8, 18),
      resolvedAt: daysAgo(8, 18),
    },
    {
      incidentKey: 'INC-1010',
      title: 'Staging cron job duplicating weekly usage report emails',
      description:
        'Scheduler fired two concurrent instances of billing-digest job after rolling restart, causing duplicate QA notifications.',
      category: 'Compute',
      priority: 'LOW',
      status: 'RESOLVED',
      environment: 'Staging',
      affectedService: 'cron-scheduler-svc',
      assignedTo: developer._id,
      createdBy: admin._id,
      resolutionNotes: 'Added distributed Redis mutex lock with 5-minute lease to ensure single-leader execution.',
      createdAt: daysAgo(11, 5),
      updatedAt: daysAgo(10, 23),
      resolvedAt: daysAgo(10, 23),
    },
    {
      incidentKey: 'INC-1011',
      title: 'Unusual IAM assume-role spike from dev sandbox account',
      description:
        'SIEM flagged 420 failed STS AssumeRole calls originating from an automated script inside sandbox-dev-04.',
      category: 'Security',
      priority: 'MEDIUM',
      status: 'RESOLVED',
      environment: 'Development',
      affectedService: 'iam-sts-guardrails',
      assignedTo: admin._id,
      createdBy: admin._id,
      resolutionNotes:
        'Revoked misconfigured test token, confirmed no unauthorized access occurred, and added stricter rate alerting.',
      createdAt: daysAgo(12, 9),
      updatedAt: daysAgo(12, 4),
      resolvedAt: daysAgo(12, 4),
    },
    {
      incidentKey: 'INC-1012',
      title: 'Backup verification check failed for analytics replica',
      description:
        'Automated nightly restore dry-run reported checksum mismatch on snapshot snap-analytics-20261229.',
      category: 'Database',
      priority: 'HIGH',
      status: 'RESOLVED',
      environment: 'Production',
      affectedService: 'analytics-replica-backup',
      assignedTo: admin._id,
      createdBy: admin._id,
      resolutionNotes:
        'Re-triggered snapshot with consistent read-lock and validated full restore in isolated VPC. Updated backup cron verification hook.',
      createdAt: daysAgo(6, 7),
      updatedAt: daysAgo(5, 19),
      resolvedAt: daysAgo(5, 19),
    },
  ];

  // Idempotent upsert by incidentKey
  for (const data of sampleIncidents) {
    await Incident.findOneAndUpdate({ incidentKey: data.incidentKey }, data, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });
  }

  console.log('CloudOps demo data seeded successfully.');
  console.log(`  Admin account:     ${adminEmail} (role: ADMIN)`);
  console.log(`  Developer account: ${devEmail} (role: DEVELOPER)`);
  console.log(`  Sample incidents:  ${sampleIncidents.length}`);
  console.log('  NOTE: Change default demo passwords before any production deployment.');

  await disconnectDB();
};

seedData().catch(async (error) => {
  console.error('Seed script failed:', error.message);
  await disconnectDB();
  process.exit(1);
});
