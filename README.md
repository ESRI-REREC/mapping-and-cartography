# Mapping & Cartography

A no-build HTML/CSS/JS app (Calcite Design System + ArcGIS Map Components, pinned
to SDK 4.31 / Calcite 2.13.2) for the **cartography stage** of the electrification
workflow. Sibling to `survey-assignment-and-approval`; backend goes through the
Next.js token server in `../server`.

## Screens

Three list pages share one engine (`page.js`), all **scoped to the signed-in
designer** (`designed_by = <username>`). `index.html` redirects to `pending.html`.

- **`pending.html`** — my designs not yet completed
  (`design_completion_date IS NULL`). Columns: project name, reference number,
  survey approved by, surveyed by, survey approved date, county, constituency,
  ward.
- **`completed.html`** — my designs completed, awaiting approval. Same columns
  **plus Design Completed**.
- **`approved.html`** — my approved designs (`design_approved_date IS NOT NULL`).
  Survey fields dropped; **Approved By + Approved Date** added.

Text columns are filterable (⋯ → Filter…). Clicking any row opens the map.

- **`map.html` + `map.js`** — full-page map centred on the project's facility
  point, with the Survey & Design Assets layers, a basemap gallery, a legend, and
  a left info panel (survey details + documents). Actions: **Go to project
  package**, **Upload map**, **Complete**. Back returns to the originating list.

## Data

The tables + info panels read the **`electrification_projects`** layer directly.
(The joined Projects × Facilities view was removed; county / constituency / ward
are facility fields and are no longer shown.) Attachments and edits are written to
the same layer feature, keyed by its `objectid`.

## Sign-in (OAuth)

Unlike the sibling apps, this UI uses **named-user sign-in** (`oauth.js`) rather
than the shared token server: the user logs in with their own ArcGIS portal
account, and the **Design table is scoped to their tasks** —
`implementation_status = 'Design' AND design_completion_date IS NULL AND
designed_by = '<username>'`. Because OAuth tokens aren't referer-bound, the app
(and its attachment downloads) work from any **registered** origin.

Setup:

1. Register a **browser** app in the portal (Content → New item → Application →
   *Register*, or Portal settings) whose **redirect URIs** include this app's
   serving origin (e.g. `http://localhost:3000`).
2. Put its **App ID** in `config.js` → `oauthAppId`.
3. Designers sign in with accounts that have **read + edit** access to the
   layers; `designed_by` must hold their **portal username** (the coded-value
   domain on the view uses usernames as codes) for the filter to match.
