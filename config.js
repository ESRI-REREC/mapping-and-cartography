/* ---------------------------------------------------------------------------
 * config.js — settings for the Mapping & Cartography UI.
 *
 * Lists projects that have reached the Cartography stage (implementation_status =
 * 'Cartography') so a cartographer can pick one up. The table + detail/map panels
 * read the electrification_projects layer directly. Attachments (uploaded maps)
 * are written to the base electrification_projects layer feature. Sign-in is a
 * named-user portal account (oauth.js); the table is scoped to the signed-in
 * cartographer (cartography_by = <username>).
 * ------------------------------------------------------------------------- */

window.APP_CONFIG = {
	portalUrl: "https://development.esriea.com/portal",
	serverRestUrl: "https://development.esriea.com/server/rest/services",

	// OAuth 2.0 app id (client_id) for named-user sign-in. Register a *browser*
	// app in the portal (Content → New item → Application → Register, or Portal
	// settings) whose redirect URIs include this app's serving origin(s), then
	// paste its App ID here. Sign-in identifies the user; the Cartography table is
	// filtered to their tasks (cartography_by = <username>).
	oauthAppId: "pi2SVsyvcepvOgLt",

	// Base Projects table — source for the tables + detail/map panels, and the
	// target for edits/attachments. (The joined view was removed; county /
	// constituency / ward are facility fields and no longer shown here.)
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
	// The portal ITEM for that service. Sublayers are loaded from the item (not
	// the raw service url) so they inherit the symbology saved on the item's
	// visualization — the FeatureServer's own drawingInfo is the plain default.
	assetsItemId: "10ee7f0af04f49288240eb8a1c12a6f5",

	// Token server (../server). Holds the credentials, exposes GET /api/token.
	// The token is referer-bound — serve these pages from the matching origin
	// (the deployed server binds to http://localhost:3000).
	serverUrl: "https://dev-server-rerec-poc.vercel.app",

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

	// Uploaded document constraints. Accepts PDF, AutoCAD DWG, and image files.
	// Uploads are renamed to {project_name}_cartography.<ext> before attaching.
	attachmentAccept: "application/pdf,.pdf,.dwg,image/*",
	attachmentMaxMB: 25,

	/* Workflow pages, all scoped to the signed-in cartographer (page.js appends
	 * `cartography_by = '<username>'` to each `where`). Column filters AND on top.
	 * Every row opens the map (map.html?oid=…). */
	pages: [
		{
			id: "pending",
			// My cartography tasks not yet completed.
			where: "implementation_status = 'Cartography' AND cartography_completion_date IS NULL",
			columns: [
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
				}
			]
		},
		{
			id: "completed",
			readonlyMap: true, // map opens without the Complete/Upload/package actions
			// My cartography completed, awaiting approval. Adds Cartography Completed.
			where:
				"implementation_status = 'Cartography' AND cartography_completion_date IS NOT NULL AND " +
				"cartography_approval_date IS NULL",
			columns: [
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
				{
					field: "cartography_completion_date",
					label: "Cartography Completed",
					width: 170,
					filterable: false,
					dateFormat: "short-date"
				}
			]
		},
		{
			id: "approved",
			readonlyMap: true, // map opens without the Complete/Upload/package actions
			// My approved cartography. Survey fields dropped; approval fields added.
			where: "implementation_status = 'Cartography' AND cartography_approval_date IS NOT NULL",
			columns: [
				{ field: "project_name", label: "Project Name", width: 200 },
				{ field: "project_reference_number", label: "Reference No.", width: 150 },
				{ field: "cartography_approved_by", label: "Approved By", width: 150 },
				{
					field: "cartography_approval_date",
					label: "Approved Date",
					width: 150,
					filterable: false,
					dateFormat: "short-date"
				}
			]
		}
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
			title: "Design Details",
			icon: "pencil",
			fields: [
				{ field: "designed_by", label: "Designed By" },
				{ field: "design_due_date", label: "Due Date" },
				{ field: "design_instructions", label: "Instructions" },
				{ field: "design_completion_date", label: "Design Completion Date" },
				{ field: "design_approved_by", label: "Design Approved By" },
				{ field: "design_approved_date", label: "Design Approved Date" }
			]
		},
		{
			title: "Cartography",
			icon: "map",
			fields: [
				{ field: "cartography_by", label: "Cartographer" },
				{ field: "cartography_assigned_by", label: "Assigned By" },
				{ field: "cartography_assign_date", label: "Assigned Date" },
				{ field: "cartography_due_date", label: "Due Date" },
				{ field: "cartography_instructions", label: "Instructions" },
				{ field: "cartography_completion_date", label: "Cartography Completion Date" },
				{ field: "cartography_approved_by", label: "Cartography Approved By" },
				{ field: "cartography_approval_date", label: "Cartography Approved Date" }
			]
		}
	]
};
