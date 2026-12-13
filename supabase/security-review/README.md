# NexusOS Supabase security review draft

**Status: preparation only.** This directory is deliberately outside `supabase/migrations`; nothing here is automatically applied. No SQL was run against Supabase. Do not move a draft into the migration directory or apply it until the live schema, existing policies, grants, triggers, and RPC definitions have been reviewed.

## What the repository establishes

The client uses these 13 public tables:

| Table | Observed use |
|---|---|
| `businesses` | Read business details; owners/admins edit them; creation uses an RPC. |
| `business_members` | Load the signed-in user's businesses and role. |
| `profiles` | Read/update the signed-in user's name. |
| `tasks` | List, add, complete, and delete tasks. |
| `deals` | List, add, update stages/contact, complete a sale, and delete. |
| `customers` | List, add, and delete; editing is also present. |
| `products` | List/add/edit/delete products and read stock. |
| `stock_movements` | Read product stock history and export rows. |
| `transactions` | Read/add/edit/delete finance entries; sales may create income. |
| `campaigns` | Read/add/update/delete campaigns. |
| `content_items` | Read/add/update/delete calendar items. |
| `activity_log` | Read recent activity in the dashboard. |
| `suppliers` | Included in backup/CSV export; no other supplier UI was found. |

These are client references, **not confirmation that all tables exist in the live database**. The exporter applies a `business_id` filter to its business tables, including `stock_movements` and `suppliers`; confirm those columns and foreign keys before using the proposed model.

The client invokes these seven RPCs. Parameter names are observed at call sites; parameter types, return types, definitions, grants, and security modes are not present in the repository.

| RPC | Observed parameters | Client purpose |
|---|---|---|
| `create_business` | `p_name`, `p_country`, `p_currency` | Create a business and select it. |
| `list_members` | `p_business` | List team members. |
| `add_member` | `p_business`, `p_email`, `p_role` | Add a pre-existing user to a business. |
| `set_member_role` | `p_business`, `p_user`, `p_role` | Change a member's role. |
| `remove_member` | `p_business`, `p_user` | Remove a member. |
| `complete_sale` | `p_deal` | Complete a deal and record income/reduce stock. |
| `adjust_stock` | `p_product`, `p_change`, `p_reason`, `p_note` | Record a stock adjustment. |

The app loads `role` from `business_members` and a related `businesses` row. This implies a membership relationship and treats the membership role `owner` as ownership; there is no observed `businesses.owner_id` access. The likely `business_id`, `user_id`, and `role` membership columns and their types must be verified, not assumed. `profiles.id` is queried by the authenticated user ID.

No SQL schema, migration, Supabase CLI configuration, automated test suite, or package/build manifest is checked in. `srs/dashboard.jsx` is an illustrative, hard-coded React dashboard and is not the active database-backed dashboard in `index.html` and `modules/`.

The client contains email/password sign-up, login, reset/recovery, session handling, and sign-out flows. These flows and the role-based screens are existing frontend functionality; provider settings and database authorization were not available to verify. The Privacy Notice asserts that businesses are isolated and specifies a hosting region, but those operational claims were not verified. The Privacy Notice and Terms also still contain operator/contact/country placeholders that must be completed before production.

## Permission requirements inferred from the existing UI

This table describes what the app currently presents, not what the database enforces.

| Resource/action | Current UI intent | Database policy target to review |
|---|---|---|
| Business details | Members see their business; owners/admins edit; creation uses `create_business`. | Membership-gated `SELECT`; owner/admin `UPDATE`; no direct member `INSERT`. |
| Memberships | Users see their own business memberships; owners/admins manage the team. Owners can assign admin/manager/staff; admins can assign manager/staff. | Self-only direct membership `SELECT`; team listing and mutations only through narrowly checked RPCs. Prevent promotion/removal of owners except an explicitly designed ownership-transfer flow. |
| Profiles | Users edit their own name. Team RPC returns member names/emails. | Self-only profile `SELECT`/`UPDATE`; team identity lookup only inside an authorized member-list RPC. |
| Tasks | Members see/add/toggle; delete message restricts deletion to manager/admin/owner. | Member-scoped reads/writes; role-gated delete. |
| Deals/customers | Team text says staff see deals; the UI exposes deal/customer creation and deal stage/contact changes; delete is manager/admin/owner. | Member-scoped access; preserve allowed status/contact operations while preventing staff from changing protected deal values or crossing business boundaries. Row-level policies alone do not restrict columns. |
| Products/stock | All members see stock; manager/admin/owner can add products; all members are offered stock adjustments; delete is admin/owner. | Member-scoped product/history reads; owner/admin/manager product creation/edit as intended; owner/admin deletion; stock changes through a validating RPC only. |
| Transactions | Finance is shown to manager/admin/owner; managers can add entries; delete/edit is presented only to admin/owner. | No staff access; manager+ read/insert; owner/admin update/delete. Sale-generated income must be authorized and atomic in `complete_sale`. |
| Campaigns/content | Team text says staff see campaigns; UI offers member create/status updates; deletion is manager/admin/owner. Content has similar UI actions. | Member-scoped reads and explicitly allowed writes; manager+ deletion. Review whether staff status updates need narrow RPCs/triggers to avoid granting broad row updates. |
| Activity log | Dashboard reads it only for owner/admin. | Owner/admin read only; writes through trusted triggers/functions, not direct client writes. |
| Suppliers | Export-only; role intent is undocumented. | Decide role visibility before enabling access. Keep direct writes denied unless a real UI/workflow requires them. |

The recent client changes hide delete controls from roles that the existing UI says cannot delete. This is UX only; users can call the API directly. RLS and RPC checks must enforce every boundary independently.

## Required implementation sequence

1. Review `00_catalog_audit.sql` against a **staging/schema export** and capture exact table columns/types, constraints, FKs, grants, RLS flags/policies, triggers, and function signatures/security settings. Do not expose function bodies or credentials in logs.
2. Compare the live catalog with this inventory; identify extra tables, old permissive policies, duplicate policies, and undocumented supplier/data uses.
3. Review each RPC body. Require authenticated identity, membership for the requested business, role checks from the database (not user metadata), input validation, explicit `search_path`, fully qualified object names, minimal `EXECUTE` grants, and tenant-bound row lookups.
4. Decide field-level update rules. Several current screens let staff update a subset of a row while managers/admins can edit more. RLS is row-based; preserve this safely with narrowly scoped RPCs or verified triggers, then update the client call sites if needed.
5. Add RLS and policies in staged migrations only after schema confirmation. Keep `business_members` from recursively querying itself in a policy; use a carefully owned private predicate/helper or a proven non-recursive policy design.
6. Test with separate users and at least two businesses for all four roles. Verify allowed and denied `SELECT`, `INSERT`, `UPDATE`, `DELETE`, exports, nested business joins, and every RPC. Include forged `business_id` and cross-business row IDs. Confirm no privileged service credential is present in browser code.
7. Deploy first to a disposable/staging Supabase project, run migrations and the full role/isolation matrix, then arrange an approved production migration and rollback plan. No production migration is ready from repository evidence alone.

## Open blockers

- The Supabase hostname could not be resolved from this environment, so live catalog and authentication access are unavailable.
- Actual schemas, existing policies, policy permissiveness, grants, trigger behavior, RPC definitions, function owners, and signatures are unknown.
- Ownership transfer, last-owner protection, invitation semantics, and supplier visibility need product-owner confirmation.
- Cross-business isolation and role enforcement have not been tested against Supabase.
- The privacy/legal placeholders and the privacy notice's database-isolation claim need owner/legal review and evidence before release.

`01_rls_migration_review_draft.sql` is intentionally non-executable and documents the policy shape only. It is not a deployable migration.
