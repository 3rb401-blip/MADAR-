# MADAR Multi-Cloud Media Storage — Implementation Plan

## Status

Planning baseline only. No provider has been connected, no production upload path has changed, and no files have been moved or deleted.

## Current production inventory (checked 2026-12-08)

- Supabase project: `MADAR` (`fzlwdujhsnlqsedhnmqt`), region `eu-west-1`, healthy.
- Upload paths in the current app:
  - Trader listing images: Supabase bucket `listing-images`.
  - Trader listing videos: Supabase bucket `listing-videos`.
  - Profile avatars: Supabase bucket `avatars`.
  - Chat attachments: private Supabase bucket `madar-chat-media`.
- Other existing buckets: `hf-listings`, `hf-stones`.
- Current object inventory query returned:
  - `avatars`: 11 objects, 2,147,977 bytes.
  - `madar-chat-media`: 4 objects, 4,009,935 bytes.
  - No objects were returned for the other buckets.
- Chat media is intentionally out of scope for the first migration phase. Preserve the chat bucket and data.

## Target architecture

Use a provider-neutral media service in the application. The browser must never receive S3 secret keys, Oracle credentials, Cloudflare API tokens, or Supabase service-role keys.

1. Browser asks an authenticated server-side upload broker for a short-lived upload URL.
2. Broker verifies the user's Supabase JWT and trader/profile ownership permissions.
3. Broker selects an enabled provider using configured priority, remaining quota, and health.
4. Broker reserves the expected object size before issuing a presigned upload URL.
5. Browser uploads directly to the selected object store (not through the function).
6. Browser confirms completion; broker verifies object metadata and records the provider, bucket, object key, size, MIME type, owner, and public/CDN URL.
7. Database stores a stable media record and the application reads the canonical URL from that record.
8. Deletes are broker-mediated and ownership checked. No browser-side provider credentials.

## Provider policy

Candidate providers, subject to account activation and verification:

- Cloudflare R2: preferred primary for public listing media because of its 10 GB-month Standard free allowance, 1 million Class A requests, 10 million Class B requests, and no direct R2 egress charge. R2 is currently not enabled in the connected Cloudflare account; API returned Cloudflare error 10042 requesting dashboard activation.
- Oracle Cloud Object Storage: candidate secondary. Oracle Always Free states 20 GB combined Standard, Infrequent Access, and Archive plus 50,000 Object Storage API requests/month after trial; eligibility and account-specific quotas must be checked in the tenancy console.
- Backblaze B2: candidate secondary/backup only after reviewing payment method and overage billing requirements. First 10 GB is free and free egress is limited to 3x average monthly storage, with partner exceptions.

Do not assume free quotas multiply by creating buckets, compartments, or accounts. Respect each provider's terms and tenancy-level limits.

## Quota and billing safeguards

- Per-provider capacity and request budgets are explicit configuration, never inferred from a provider's marketing page alone.
- Soft alert at 80%; urgent alert at 95%.
- Stop new uploads to a provider before its configured free limit is exceeded; existing files remain readable.
- If no configured provider has safe remaining capacity, reject new uploads with a clear message. Never silently fall back to a paid provider.
- Do not enable pay-as-you-go, add payment cards, or upgrade accounts without the owner's explicit approval.
- App-side guards are not a billing guarantee. Provider billing alerts, account limits, and payment settings must also be reviewed.

## Data model to add in the implementation phase

- `hf_media_objects`: immutable object identity, owner, purpose, provider, bucket, key, byte size, MIME type, visibility, public URL, checksum, lifecycle state, timestamps.
- `hf_media_storage_providers`: non-secret provider status, priority, configured quota ceiling, tracked usage, alert thresholds, enabled flag.
- Secrets stay in Supabase Edge Function secrets or provider-side secret storage; never in SQL rows or `VITE_*` variables.

All exposed tables must have RLS. Writes to provider configuration and usage must be server-side only. Use atomic reservation logic to avoid concurrent uploads exceeding a quota.

## Rollout sequence

1. Verify and snapshot the current Supabase buckets and object counts (completed; no object copy performed).
2. Obtain/activate one external provider without accepting paid terms.
3. Configure server-side secrets and public delivery domain.
4. Implement the upload broker, atomic quota reservations, object registry, and admin usage panel.
5. Route new listing images and videos through the broker, retaining Supabase as a configured fallback only while its own free quota permits.
6. Route avatars after listing media is stable.
7. Keep chat media on its existing private Supabase bucket until the user explicitly asks to re-enable/migrate chat.
8. Test upload, public delivery, private access, delete, provider outage, quota exhaustion, and cross-user access before enabling production traffic.

## Owner actions required

- Activate Cloudflare R2 from the Cloudflare dashboard if the activation flow does not request a payment method or paid upgrade. Stop if it does.
- Create an Oracle Cloud tenancy only if the signup flow can be completed under the owner's no-payment requirement. The owner must complete identity verification and accept Oracle's terms; do not share passwords, card details, or API secrets in chat.
- If any provider requires a payment method or paid account upgrade, leave it disabled until the owner explicitly approves.

## Non-goals

- No copying or deleting existing objects in this planning phase.
- No changing production upload behavior in this planning phase.
- No chat reactivation.
- No promise of unlimited free storage or zero bills solely from application code.
