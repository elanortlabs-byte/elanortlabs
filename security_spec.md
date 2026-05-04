# Security Specification - Lead Capture

## Data Invariants
- A lead must have a valid full name, email, phone, and organization.
- `createdAt` must be the server time.
- Leads are immutable after creation (from the client side).
- Public users can only create leads; they cannot read, update, or delete them.

## The "Dirty Dozen" Payloads (Red Team Test Cases)

1. **Shadow Update**: Attempt to update an existing lead. Result: `PERMISSION_DENIED`.
2. **Identity Spoofing**: Attempt to set a custom `leadId`. Result: `PERMISSION_DENIED` (if using custom ID path) or rejected by rule.
3. **Ghost Field**: Attempt to create a lead with an extra `isVerified: true` field. Result: `PERMISSION_DENIED`.
4. **PII Leak**: Attempt to `get` a lead document by its ID as an unauthenticated user. Result: `PERMISSION_DENIED`.
5. **Collection Scraping**: Attempt to `list` all leads as an unauthenticated user. Result: `PERMISSION_DENIED`.
6. **Invalid Type (Email)**: Send `email: true` instead of a string. Result: `PERMISSION_DENIED`.
7. **Resource Poisoning (Large Data)**: Send a `message` that is 2MB. Result: `PERMISSION_DENIED` (via `.size()` check).
8. **Resource Poisoning (Long ID)**: Try to write to a path with 2KB ID. Result: `PERMISSION_DENIED`.
9. **Missing Required Field**: Create lead without `phone`. Result: `PERMISSION_DENIED`.
10. **Client Timestamp**: Attempt to set `createdAt` to a past date from the client. Result: `PERMISSION_DENIED`.
11. **Spoofed Admin Read**: Attempt to read leads by setting a local `isAdmin` flag (simulated). Result: `PERMISSION_DENIED`.
12. **Null Field**: Send `fullName: null`. Result: `PERMISSION_DENIED`.
