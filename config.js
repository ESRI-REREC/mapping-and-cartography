/* ---------------------------------------------------------------------------
 * config.js — settings for the Mapping & Cartography UI.
 *
 * Lists projects that have reached the Design stage (implementation_status =
 * 'Design') so a cartographer can pick one up. The table + detail/map panels
 * read the joined Projects × Facilities view (so county/constituency/ward show
 * alongside the survey fields). Attachments (uploaded PDFs) are written to the
 * base electrification_projects layer feature. No credentials in the browser:
 * auth.js fetches a short-lived token from the token server.
 * ------------------------------------------------------------------------- */

window.APP_CONFIG = {
	portalUrl: "https://development.esriea.com/portal",
	serverRestUrl: "https://development.esriea.com/server/rest/services",

	// OAuth 2.0 app id (client_id) for named-user sign-in. Register a *browser*
	// app in the portal (Content → New item → Application → Register, or Portal
	// settings) whose redirect URIs include this app's serving origin(s), then
	// paste its App ID here. Sign-in identifies the user; the Design table is
	// filtered to their tasks (designed_by = <username>).
	oauthAppId: "pi2SVsyvcepvOgLt",

	// Joined Projects × Facilities view (non-spatial). Source for the table and
	// the detail/map info panels. Its own `objectid` keys the map lookup.
	viewLayerUrl:
		"https://development.esriea.com/server/rest/services/Hosted/Electrification_Projects_and_Facilities/FeatureServer/0",

	// Base Projects table. Uploaded PDFs are attached to this layer's feature
	// (matched by project_reference_number). hasAttachments = true.
	projectsLayerUrl:
		"https://development.esriea.com/server/rest/services/Hosted/electrification_projects/FeatureServer/0",

	// Facilities layer — the map centres on the facility point whose
	// reference_number matches the project's.
	facilitiesLayerUrl:
		"https://development.esriea.com/server/rest/services/Hosted/Facilities/FeatureServer/0",

	// Survey & Design Assets feature service — every sublayer is added to the map
	// view and toggled through the layer list.
	assetsServiceUrl:
		"https://development.esriea.com/server/rest/services/Hosted/Survey_and_Design_Assets/FeatureServer",

	// Token server (../server). Holds the credentials, exposes GET /api/token.
	// The token is referer-bound — serve these pages from the matching origin
	// (the deployed server binds to http://localhost:3000).
	serverUrl: "https://dev-server-rerec-poc.vercel.app",

	// Design-stage tasks not yet marked complete. (Per-user scoping by designed_by
	// is pending the sign-in decision — see README / the auth discussion.)
	designStageWhere:
		"implementation_status = 'Design' AND design_completion_date IS NULL",

	// The "Go to project package" button opens this portal item page.
	projectPackageUrl:
		"https://development.esriea.com/portal/home/item.html?id=12c46f6581c948afb5e527f4a2170c45",

	// Map view settings (map.html).
	mapBasemap: "gray-vector", // Light Gray Canvas (vector)
	mapFallbackCenter: [36.79037290204911, -1.2597187025957526],
	mapFallbackZoom: 12,
	mapFacilityZoom: 17,
	// Survey & Design Assets sublayers all start visible EXCEPT those whose name
	// begins with one of these prefixes (the suggested_* design outputs).
	mapHiddenLayerPrefixes: ["suggested_"],

	// Per-layer renderer overrides (ArcGIS autocast), keyed by sublayer name.
	// Layers not listed here keep the service's published symbology. These flow
	// through to both the map and the legend. Add more entries as needed.
	layerRenderers: {
		"Proposed HT Lines": {
			type: "simple",
			symbol: { type: "simple-line", color: [230, 0, 0], width: 2, style: "dash" }
		}
	},

	// Uploaded document constraints. Accepts PDF, AutoCAD DWG, and image files.
	// Uploads are renamed to {project_name}_design.<ext> before attaching.
	attachmentAccept: "application/pdf,.pdf,.dwg,image/*",
	attachmentMaxMB: 25,

	/* Table columns, in order. implementation_status is deliberately omitted
	 * (every row is Design). Clicking a row opens the map (map.html?oid=…). */
	tableColumns: [
		{ field: "project_name", label: "Project Name", width: 200 },
		{ field: "project_reference_number", label: "Reference No.", width: 150 },
		{ field: "survey_approved_by", label: "Survey Approved By", width: 170 },
		{ field: "surveyed_by", label: "Surveyed By", width: 150 },
		{
			field: "survey_approved_date",
			label: "Survey Approved",
			width: 150,
			filterable: false,
			dateFormat: "short-date"
		},
		{ field: "county", label: "County", width: 130 },
		{ field: "constituency", label: "Constituency", width: 150 },
		{ field: "ward", label: "Ward", width: 150 }
	],

	/* Collapsible panels shown in the map's side panel. */
	detailSections: [
		{
			title: "Project Details",
			icon: "information",
			fields: [
				{ field: "project_reference_number", label: "Reference Number" },
				{ field: "funding_year", label: "Funding Year" },
				{ field: "initiator_category", label: "Initiator Category" },
				{ field: "funding_category", label: "Funding Category" }
			]
		},
		{
			title: "Survey Details",
			icon: "compass",
			fields: [
				{ field: "surveyed_by", label: "Surveyed By" },
				{ field: "survey_completion_date", label: "Survey Completion Date" },
				{ field: "survey_approved_by", label: "Survey Approved By" },
				{ field: "survey_approved_date", label: "Survey Approved Date" }
			]
		},
		{
			title: "Location",
			icon: "pin",
			fields: [
				{ field: "county", label: "County" },
				{ field: "constituency", label: "Constituency" },
				{ field: "ward", label: "Ward" }
			]
		}
	]
};
