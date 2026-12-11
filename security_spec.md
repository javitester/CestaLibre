# CestaLibre Security Specification (Phase 0 — Payload-First Security TDD)

## 1. Data Invariants
1. **Owner-Only Profile & PII Isolation**: `/users/{userId}` holds user PII (`email`, `displayName`, `photoURL`) and is strictly readable and writable ONLY by `request.auth.uid == userId` with `request.auth.token.email_verified == true`. Collection listing (`allow list`) is strictly forbidden.
2. **Master Gate Relational Sync**: Every document in `/users/{userId}/sync/{docId}` requires the parent `/users/{userId}` document to exist and have `uid == request.auth.uid`, and `docId == 'planner'`.
3. **Immutable Identity & Timestamps**: `uid` / `ownerId` and `createdAt` can NEVER change on update. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
4. **Strict Keys & Bounded Arrays**: No ghost/shadow fields (`hasOnly` on create, `affectedKeys().hasOnly(...)` on update). All arrays are strictly bounded (`monthlyMenu <= 4`, `usedRecipeHistory <= 80`, `manualItems <= 100`, `savedWeeks <= 50`, `savedMonths <= 24`, `favoriteRecipes <= 200`) with first-element type validation when non-empty.
5. **Path Hardening**: All `{userId}` and `{docId}` path variables match `^[a-zA-Z0-9_\-]+$` and `.size() <= 128`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Yield PERMISSION_DENIED)
1. **Unauthenticated read of `/users/alice`** -> `{ auth: null }` -> DENIED.
2. **Cross-user PII read of `/users/alice` by `bob`** -> `{ auth: { uid: "bob", email_verified: true } }` -> DENIED.
3. **Unverified email write to `/users/alice`** -> `{ auth: { uid: "alice", email_verified: false }, data: { uid: "alice", ... } }` -> DENIED.
4. **Shadow/Ghost Field injection on `/users/alice`** -> `{ uid: "alice", isAdmin: true, createdAt: serverTime, updatedAt: serverTime }` -> DENIED (`hasOnly` rejects `isAdmin`).
5. **Identity spoofing on `/users/alice/sync/planner`** -> `{ ownerId: "bob", ... }` while authenticated as `alice` -> DENIED.
6. **Orphaned sync write without parent `/users/alice`** -> writing `/users/alice/sync/planner` before parent `/users/alice` exists -> DENIED (Master Gate `exists(...)`).
7. **ID Poisoning on `{docId}`** -> writing `/users/alice/sync/../../../etc` or invalid `docId: "other"` -> DENIED (`isValidId` + `docId == 'planner'`).
8. **Client-forged timestamp** -> `{ ..., createdAt: "2020-01-01T00:00:00Z", updatedAt: "2020-01-01T00:00:00Z" }` -> DENIED (`request.time` check).
9. **Immutable `createdAt` mutation on update** -> updating `/users/alice/sync/planner` with modified `createdAt` -> DENIED (`affectedKeys().hasOnly(...)` + `incoming().createdAt == existing().createdAt`).
10. **Denial-of-Wallet oversized array** -> `savedWeeks` with 51 items or `favoriteRecipes` with 201 items -> DENIED (`.size() <= 50` / `<= 200`).
11. **Array element type poisoning** -> `favoriteRecipes: [12345]` (number instead of string) -> DENIED (`data.favoriteRecipes[0] is string`).
12. **Collection listing / scraping** -> `list /users` or `list /users/alice/sync` -> DENIED (`allow list: if false;`).
