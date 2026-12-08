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
- Tigris: NOT approved for MADAR pending written permission. Its published service terms restrict the license to the customer's internal use and prohibit using the service on behalf of, or to provide a product/service to, third parties. That appears incompatible with hosting trader uploads for a marketplace.
- ImageKit: best image-delivery candidate to test next. Its official Forever Free plan documents 3 GB fixed DAM storage and 20 GB monthly bandwidth; new uploads stop at the storage cap and delivery stops at the bandwidth cap. Free plan has no custom domain. This is suitable for a controlled image-only pilot if signup confirms no payment method and its terms permit MADAR's marketplace use. Do not route video files through it; free video processing is separately limited.
- Filebase: no-card object-storage candidate for a controlled technical evaluation. Its Free tier documents 5 GB storage, 5 GB/month object bandwidth, 1 million Class A and 10 million Class B requests, and hard read-only behavior when storage/bandwidth caps are exceeded (no overage billing on Free). However, public buckets are paid-plan only; Free buckets are private and use expiring presigned URLs. Custom domains are also not included. Therefore it is NOT yet approved as the public listing-image origin. It may be used for a private proof-of-concept only.
- Backblaze B2: account signup says no credit card is required and first 10 GB is free, but its public-bucket setup instructions require payment history or a credit-card verification fee. This makes it unsuitable for the no-card public-image requirement unless Backblaze confirms a no-card route in writing.
- Oracle Cloud Object Storage: not approved under the no-card rule because signup/payment verification may require a card; do not proceed to payment setup.
- Cloudflare R2: technically the strongest fit for public media, but the connected account currently requires subscription activation and the user has chosen not to add a card. Keep disabled.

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
2. Obtain one provider whose Free tier explicitly permits the intended marketplace use and public image delivery without a card or overage risk.
3. Configure server-side secrets and public delivery domain.
4. Implement the upload broker, atomic quota reservations, object registry, and admin usage panel.
5. Route new listing images and videos only after public delivery and hard-cap behavior are verified.
6. Route avatars after listing media is stable.
7. Keep chat media on its existing private Supabase bucket until the user explicitly asks to re-enable/migrate chat.
8. Test upload, public delivery, private access, delete, provider outage, quota exhaustion, and cross-user access before enabling production traffic.

## Owner actions required

- Activate Cloudflare R2 from the Cloudflare dashboard if the activation flow does not request a payment method or paid upgrade. Stop if it does.
- If the owner wants an ImageKit image-delivery pilot, create the Forever Free account at https://imagekit.io/plans/ only if signup does not request a card/payment commitment. Confirm marketplace/commercial terms before production use. The free plan is capped at 3 GB storage and 20 GB monthly bandwidth, and has no custom domain.
- Filebase can be used for private storage testing only: create an account at https://filebase.com/signup if desired. Public buckets are unavailable on the Free tier, so it cannot be the production image host without a paid plan.
- Do not create a Tigris account for MADAR unless Tigris grants written permission for a marketplace/SaaS third-party-user workload.
- Do not proceed with Backblaze public buckets, Oracle, or Cloudflare R2 if the signup/activation flow asks for a card or paid subscription.
- If any provider requires a payment method or paid account upgrade, leave it disabled.

## Non-goals

- No copying or deleting existing objects in this planning phase.
- No changing production upload behavior in this planning phase.
- No chat reactivation.
- No promise of unlimited free storage or zero bills solely from application code.
