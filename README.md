# Mapping & Cartography

A no-build HTML/CSS/JS app (Calcite Design System + ArcGIS Map Components, pinned
to SDK 4.31 / Calcite 2.13.2) for the **cartography stage** of the electrification
workflow. Sibling to `survey-assignment-and-approval`; backend goes through the
Next.js token server in `../server`.

## Screens

- **`index.html` + `list.js`** — table of projects at the **Design** stage
  (`implementation_status = 'Design'`). Columns: project name, reference number,
  survey approved by, surveyed by, survey approved date, county, constituency,
  ward. Text columns are filterable (⋯ → Filter…). Clicking a row opens the map.
- **`map.html` + `map.js`** — full-page map centred on the project's facility
  point, with the Survey & Design Assets layers, a basemap gallery, and a left
  info panel (survey details + documents). Two actions:
  - **Download .ppkx** — downloads a fixed ArcGIS Pro project package (the portal
    item in `config.mapPackageItemId`) saved as `Project_Design.ppkx`.
  - **Upload document** — attaches a PDF, DWG, or image file to the project,
    renamed to `{project_name}_design.<ext>`.

## Data

The table + info panels read the joined **`Electrification_Projects_and_Facilities`**
view (project fields + the facility's county/constituency/ward), keyed by the
view's `objectid`. Attachments are written to the **base `electrification_projects`
layer** feature (which has `hasAttachments = true`), matched by
`project_reference_number` — the view itself is read-only display.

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
