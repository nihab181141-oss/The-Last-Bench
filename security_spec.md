# Security Specification — Crestline Collective Firestore Architecture

## 1. Data Invariants
1. **Identity & Role Integrity**: Users cannot self-assign `admin` or `ambassador` roles on `users/{uid}` or `ambassadors/{uid}`. Admin privileges derive exclusively from verified email bootstrap (`nihabalmahjabin@gmail.com` with `email_verified == true`) or an admin-created document in `admins/{uid}`.
2. **Commission & Sales Authority**: Ambassadors can submit referral leads (`status: 'submitted'`, `orderValueBdt: 0`) but can never approve their own referrals, modify their commission rate, or create/update `commissions/{commissionId}` records. Only admins can calculate and approve commissions on collected, non-refunded eligible sales.
3. **PII Isolation**: User profiles, school partnership inquiries, customer orders, quotations, and contact messages containing phone numbers, emails, and addresses are strictly scoped to the document owner or admin. Public order status lookup uses a non-PII `orderTrackings/{trackingKey}` document with `allow list: if false`.
4. **Unit Economics Isolation**: Manufacturing, packaging, and delivery unit costs live in `productCosts/{productId}` and `expenses/{expenseId}`, accessible strictly to admins.
5. **Timestamp & Payload Bounds**: Every document enforces server-time creation/update invariants (`request.time`), strict `keys().hasAll` + `keys().hasOnly` key allowlists, regex-validated IDs, and bounded string/array sizes.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Escalation**: Creating `/users/{uid}` with `role: "admin"` as a standard signed-in user -> `PERMISSION_DENIED`.
2. **Ambassador Commission Tampering**: Updating `/ambassadors/{uid}` to set `commissionRate: 25` or `commissionBalanceBdt: 50000` -> `PERMISSION_DENIED`.
3. **Self-Approval of Referral**: Updating `/referrals/{id}` as ambassador to `status: "verified_sale"` -> `PERMISSION_DENIED`.
4. **Direct Commission Forgery**: Creating `/commissions/{id}` as an ambassador -> `PERMISSION_DENIED`.
5. **Unverified Email Spoofing**: Requesting admin access with matching email but `email_verified: false` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Creating `/quotations/{id}` with an extra undocumented field `approvedBySystem: true` -> `PERMISSION_DENIED`.
7. **Status Shortcutting on Order**: Guest/customer creating `/orders/{id}` directly with `stage: "Delivered"` and `paymentStatus: "paid"` -> `PERMISSION_DENIED`.
8. **Cross-Tenant PII Scraping**: Authenticated user running `list` on `/orders` or `/quotations` without matching `userId` -> `PERMISSION_DENIED`.
9. **ID Poisoning**: Creating `/products/{1500_char_id}` or `/contactMessages/{invalid$id}` -> `PERMISSION_DENIED`.
10. **Denial-of-Wallet Oversized String**: Submitting `/contactMessages/{id}` with a 50,000-char `message` -> `PERMISSION_DENIED`.
11. **Cost Data Exfiltration**: Non-admin reading `/productCosts/{id}` or `/expenses/{id}` -> `PERMISSION_DENIED`.
12. **Fake Review Publishing**: Guest creating `/reviews/{id}` with `published: true` -> `PERMISSION_DENIED`.
