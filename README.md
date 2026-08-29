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
  - **Download .mapx** — builds a client-side ArcGIS Pro map-exchange document
    (JSON) for the project and downloads it as `{project_name}_design.mapx`.
  - **Upload document** — attaches a PDF, DWG, or image file to the project,
    renamed to `{project_name}_design.<ext>`.

## Data

The table + info panels read the joined **`Electrification_Projects_and_Facilities`**
view (project fields + the facility's county/constituency/ward), keyed by the
view's `objectid`. Attachments are written to the **base `electrification_projects`
layer** feature (which has `hasAttachments = true`), matched by
`project_reference_number` — the view itself is read-only display.

## Running

The token is **referer-bound** to the server's `ARCGIS_REFERER` (the deployed
server binds to `http://localhost:3000`), so **serve these pages from that same
origin** for secured reads *and* the attachment upload to succeed. Point
`config.js` `serverUrl` at your token server. See `../server/README.md`.
