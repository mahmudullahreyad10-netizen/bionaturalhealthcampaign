# Security Specification - Child Health Campaign

## Data Invariants
1. A child record must have a unique identifier (HC prefix).
2. A health record cannot exist without an associated child record.
3. Registration dates and visit dates must be server-generated (validated via rules).
4. Only verified administrators can list all child records.
5. Users can only register children if they are authenticated.

## The "Dirty Dozen" Payloads (Denial Tests)

1. **Identity Spoofing**: Attempting to create a child with a different `ownerId`.
2. **Schema Poisoning**: Adding extra fields to the child record (e.g., `role: 'admin'`).
3. **Invalid ID**: Using a 2KB string as a child ID.
4. **State Skip**: Manually sets `status` to 'Archived' on creation (if restricted).
5. **PII Leak**: Non-admin attempting to list the `/children` collection.
6. **Relational Orphan**: Creating a `healthRecord` for a non-existent `childId`.
7. **Timestamp Fraud**: Providing a client-side `registrationDate` instead of server timestamp.
8. **Resource Exhaustion**: Sending a 1MB string in the `name` field.
9. **Type Mismatch**: Sending `age` as a string instead of an integer.
10. **Admin Escalation**: Attempting to write to the `/admins` collection.
11. **Negative Age**: Sending `age: -5`.
12. **Unauthorized Update**: A non-admin user attempting to change a child's `status`.

## Test Scenarios (Manual/Logic Check)
- **PASS**: Signed-in user creates a child record with correct `ownerId` and server timestamp.
- **PASS**: Admin views the dashboard and fetches all children.
- **FAIL**: Unauthenticated user attempts to create a child record.
- **FAIL**: Non-admin user attempts to `get` a child record they didn't create.
