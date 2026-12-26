/**
 * Generates nodes/Obscreen/actions/generic/operations.ts from the API schema of Obscreen Studio.
 *
 *   npm run generate -- ../obscreen-studio/resources/api/schema.json
 *
 * It fails when an operation of the API has no place in the node, or the other way around, so the
 * two can't drift apart: add the new operation to OPERATIONS below, then run it again.
 */
const { readFileSync, writeFileSync } = require('fs');
const path = require('path');

/** operationId: [resource, operation, name, parameters shown first although they are optional] */
const OPERATIONS = {
	get_content_type: ['contents', 'getType', 'Get Type'],
	list_templates: ['contents', 'getTemplates', 'Get Templates'],
	create_content_from_template: ['contents', 'createFromTemplate', 'Create From Template', ['name']],
	move_contents: ['contents', 'moveMany', 'Move Many', ['content_ids', 'folder_ids', 'folder_id']],
	delete_contents: ['contents', 'deleteMany', 'Delete Many', ['content_ids', 'folder_ids']],
	list_content_params: ['contents', 'getParams', 'Get Widget Parameters'],
	get_content_stream: ['contents', 'getStream', 'Get Stream State'],

	create_starter_playlist: ['playlists', 'createStarter', 'Create Starter'],
	duplicate_playlist: ['playlists', 'duplicate', 'Duplicate'],

	update_slide: ['slides', 'updateFields', 'Update Fields'],
	duplicate_slide: ['slides', 'duplicate', 'Duplicate'],
	update_slides: ['slides', 'updateMany', 'Update Many'],

	list_notifications: ['notifications', 'getAll', 'Get Many'],
	create_notification: ['notifications', 'create', 'Create'],
	get_notification: ['notifications', 'get', 'Get'],
	update_notification: ['notifications', 'update', 'Update'],
	delete_notification: ['notifications', 'delete', 'Delete'],
	duplicate_notification: ['notifications', 'duplicate', 'Duplicate'],

	list_screens: ['screens', 'getAll', 'Get Many'],
	create_screen: ['screens', 'create', 'Create'],
	pair_screen: ['screens', 'pair', 'Pair'],
	list_browsers: ['screens', 'getBrowsers', 'Get Browsers'],
	claim_browser: ['screens', 'claimBrowser', 'Save Browser as Screen'],
	refresh_screens: ['screens', 'refreshAll', 'Refresh All'],
	move_screens: ['screens', 'moveMany', 'Move Many', ['screen_ids', 'folder_ids', 'folder_id']],
	get_screen: ['screens', 'get', 'Get'],
	update_screen: ['screens', 'update', 'Update'],
	delete_screen: ['screens', 'delete', 'Delete'],
	get_screen_working_hours: ['screens', 'getWorkingHours', 'Get Working Hours'],
	set_screen_working_hours: ['screens', 'setWorkingHours', 'Set Working Hours'],
	reset_screen_working_hours: ['screens', 'resetWorkingHours', 'Reset Working Hours'],
	identify_screen: ['screens', 'identify', 'Identify'],
	refresh_screen: ['screens', 'refresh', 'Refresh'],
	get_screen_settings: ['screens', 'getSettings', 'Get Device Settings'],
	update_screen_setting: ['screens', 'updateSetting', 'Update Device Setting'],
	update_screen_clock: ['screens', 'updateClock', 'Update Clock'],
	send_screen_command: ['screens', 'sendCommand', 'Send Command'],

	list_screen_folders: ['screenFolders', 'getAll', 'Get Many'],
	create_screen_folder: ['screenFolders', 'create', 'Create'],
	get_screen_folder_by_path: ['screenFolders', 'getByPath', 'Get by Path'],
	get_screen_folder: ['screenFolders', 'get', 'Get'],
	update_screen_folder: ['screenFolders', 'update', 'Update'],
	delete_screen_folder: ['screenFolders', 'delete', 'Delete'],

	list_broadcasts: ['broadcasts', 'getAll', 'Get Many'],
	create_broadcast: ['broadcasts', 'create', 'Create', ['playlist_id']],
	get_broadcast: ['broadcasts', 'get', 'Get'],
	update_broadcast: ['broadcasts', 'update', 'Update'],
	delete_broadcast: ['broadcasts', 'delete', 'Delete'],
	duplicate_broadcast: ['broadcasts', 'duplicate', 'Duplicate'],
	list_broadcast_screens: ['broadcasts', 'getScreens', 'Get Screens'],
	add_broadcast_screens: ['broadcasts', 'addScreens', 'Add Screens'],
	remove_broadcast_screen: ['broadcasts', 'removeScreen', 'Remove Screen'],
	get_broadcast_working_hours: ['broadcasts', 'getWorkingHours', 'Get Working Hours'],
	set_broadcast_working_hours: ['broadcasts', 'setWorkingHours', 'Set Working Hours'],
	reset_broadcast_working_hours: ['broadcasts', 'resetWorkingHours', 'Reset Working Hours'],
	get_broadcast_layout: ['broadcasts', 'getLayout', 'Get Video Wall'],
	set_broadcast_layout: ['broadcasts', 'setLayout', 'Set Video Wall', ['tiles']],
	reset_broadcast_layout: ['broadcasts', 'resetLayout', 'Reset Video Wall'],
	identify_broadcast_screens: ['broadcasts', 'identify', 'Identify Screens'],
	refresh_broadcast_screens: ['broadcasts', 'refresh', 'Refresh Screens'],

	list_clients: ['clients', 'getAll', 'Get Many'],
	get_client: ['clients', 'get', 'Get'],
	update_client: ['clients', 'update', 'Update'],
	delete_client: ['clients', 'delete', 'Delete'],
	identify_client: ['clients', 'identify', 'Identify'],
	refresh_client: ['clients', 'refresh', 'Refresh'],

	list_zones: ['zones', 'getAll', 'Get Many'],
	create_zone: ['zones', 'create', 'Create'],
	rename_zone: ['zones', 'update', 'Update'],
	delete_zone: ['zones', 'delete', 'Delete'],

	list_workspaces: ['workspaces', 'getAll', 'Get Many'],
	create_workspace: ['workspaces', 'create', 'Create'],
	get_current_workspace: ['workspaces', 'getCurrent', 'Get Current'],
	get_workspace: ['workspaces', 'get', 'Get'],
	update_workspace: ['workspaces', 'update', 'Update'],
	delete_workspace: ['workspaces', 'delete', 'Delete'],
	list_workspace_users: ['workspaces', 'getUsers', 'Get Users'],
	add_workspace_user: ['workspaces', 'addUser', 'Add User'],
	remove_workspace_user: ['workspaces', 'removeUser', 'Remove User'],

	list_users: ['users', 'getAll', 'Get Many'],
	create_user: ['users', 'create', 'Create', ['role']],
	move_users: ['users', 'moveMany', 'Move Many', ['user_ids', 'folder_ids', 'folder_id']],
	get_user: ['users', 'get', 'Get'],
	update_user: ['users', 'update', 'Update'],
	delete_user: ['users', 'delete', 'Delete'],

	list_user_folders: ['userFolders', 'getAll', 'Get Many'],
	create_user_folder: ['userFolders', 'create', 'Create'],
	get_user_folder_by_path: ['userFolders', 'getByPath', 'Get by Path'],
	get_user_folder: ['userFolders', 'get', 'Get'],
	update_user_folder: ['userFolders', 'update', 'Update'],
	delete_user_folder: ['userFolders', 'delete', 'Delete'],

	list_teams: ['teams', 'getAll', 'Get Many'],
	create_team: ['teams', 'create', 'Create'],
	get_team: ['teams', 'get', 'Get'],
	update_team: ['teams', 'update', 'Update'],
	delete_team: ['teams', 'delete', 'Delete'],
	duplicate_team: ['teams', 'duplicate', 'Duplicate'],
	add_team_users: ['teams', 'addUsers', 'Add Users'],
	remove_team_user: ['teams', 'removeUser', 'Remove User'],

	list_settings: ['settings', 'getAll', 'Get Many'],
	update_settings: ['settings', 'update', 'Update'],
	set_setting_file: ['settings', 'setFile', 'Set File'],
	delete_setting_file: ['settings', 'deleteFile', 'Delete File'],

	list_plugins: ['plugins', 'getAll', 'Get Many'],
	get_plugin: ['plugins', 'get', 'Get'],
	update_plugin: ['plugins', 'update', 'Update'],

	get_auth: ['authentication', 'get', 'Get'],
	update_auth: ['authentication', 'update', 'Update'],

	get_sso: ['sso', 'getAll', 'Get Many'],
	set_sso_provider: ['sso', 'update', 'Update'],
	delete_sso_provider: ['sso', 'delete', 'Delete'],
	test_sso_provider: ['sso', 'test', 'Test'],

	get_license: ['license', 'get', 'Get'],
	set_license: ['license', 'update', 'Update'],
	delete_license: ['license', 'delete', 'Delete'],
	sync_license: ['license', 'sync', 'Synchronize'],

	get_system: ['system', 'get', 'Get'],
	restart_system: ['system', 'restart', 'Restart'],
	update_system: ['system', 'update', 'Update'],
	reset_start_counter: ['system', 'resetStartCounter', 'Reset Start Counter'],
	get_livestreaming: ['system', 'getLivestreaming', 'Get Live Streaming State'],
	restart_livestreaming: ['system', 'restartLivestreaming', 'Restart Live Streaming'],

	get_profile: ['profile', 'get', 'Get'],
	update_profile: ['profile', 'update', 'Update'],

	search: ['search', 'objects', 'Search Objects'],
	search_places: ['search', 'places', 'Search Places'],
};

/**
 * The operations written by hand in the other actions, with the parameters they handle themselves.
 * The parameters left are offered in the additional fields of the operation.
 */
const HAND_WRITTEN = {
	list_contents: ['contents', 'getAll', '*'],
	create_content: ['contents', 'create', ['name', 'type', 'folder_id', 'folder_path', 'location', 'object']],
	list_content_types: ['contents', 'getTypes', '*'],
	get_content: ['contents', 'get', '*'],
	update_content: ['contents', 'update', ['content_id', 'name']],
	delete_content: ['contents', 'delete', ['content_id']],
	get_content_location: ['contents', 'getLocation', '*'],

	list_content_folders: ['contentFolders', 'getAll', '*'],
	create_content_folder: ['contentFolders', 'create', ['name', 'parent_folder_id']],
	get_content_folder_by_path: ['contentFolders', 'get', '*'],
	get_content_folder: ['contentFolders', 'get', '*'],
	update_content_folder: ['contentFolders', 'update', ['folder_id', 'name', 'parent_folder_id']],
	delete_content_folder: ['contentFolders', 'delete', ['folder_id']],

	list_playlists: ['playlists', 'getAll', '*'],
	create_playlist: ['playlists', 'create', ['name', 'enabled', 'loop_mode']],
	get_playlist: ['playlists', 'get', '*'],
	update_playlist: ['playlists', 'update', ['playlist_id', 'name', 'enabled', 'loop_mode']],
	delete_playlist: ['playlists', 'delete', ['playlist_id']],
	list_playlist_slides: ['playlists', 'getSlides', '*'],
	list_playlist_notifications: ['playlists', 'getNotifications', '*'],

	list_slides: ['slides', 'getAll', '*'],
	create_slide: ['slides', 'create', '*'],
	reorder_slides: ['slides', 'updatePositions', '*'],
	get_slide: ['slides', 'get', '*'],
	delete_slide: ['slides', 'delete', '*'],
};

/** The list each id is picked from. */
const SEARCHES = {
	content_id: 'searchContents',
	watermark_content_id: 'searchContents',
	playlist_id: 'searchPlaylists',
	slide_id: 'searchSlides',
	screen_id: 'searchScreens',
	broadcast_id: 'searchBroadcasts',
	client_id: 'searchClients',
	zone_id: 'searchZones',
	workspace_id: 'searchWorkspaces',
	user_id: 'searchUsers',
	team_id: 'searchTeams',
	owned_by_team_id: 'searchTeams',
	primary_team_id: 'searchTeams',
	plugin_id: 'searchPlugins',
	template: 'searchTemplates',
};

const FOLDER_SEARCHES = {
	contents: 'searchFolders',
	contentFolders: 'searchFolders',
	screens: 'searchScreenFolders',
	screenFolders: 'searchScreenFolders',
	users: 'searchUserFolders',
	userFolders: 'searchUserFolders',
};

const LABELS = {
	config: 'Configuration',
	lang: 'Language',
	firstname: 'First Name',
	lastname: 'Last Name',
	owned_by_team_id: 'Owner Team',
	primary_team_id: 'Primary Team',
	radius_km: 'Radius (Km)',
	pin_code: 'PIN Code',
	host: 'IP Address or Host',
	manual_ip: 'Manual IP',
	object: 'Binary Input',
	q: 'Search Term',
	ntp_auto: 'Automatic Time',
	tz_auto: 'Automatic Timezone',
	jit_enabled: 'Create Users on First Sign-In',
	params: 'Widget Parameters',
	key: 'Setting Key',
	content_ids: 'Content IDs',
	folder_ids: 'Folder IDs',
	screen_ids: 'Screen IDs',
	slide_ids: 'Slide IDs',
	user_ids: 'User IDs',
	team_ids: 'Team IDs',
	workspace_ids: 'Workspace IDs',
};

const EXAMPLES = {
	positions: '{"12": 0, "15": 1}',
	canvas: '{"width": 3840, "height": 1080}',
	tiles: '[{"screen_id": 1, "x": 0, "y": 0, "width": 1920, "height": 1080}]',
	settings: '{"instance_name": "Lobby"}',
	pin_code: '123456',
	path: '/drive/My Folder',
	folder_path: '/drive/My Folder',
	parent_folder_path: '/drive/My Folder',
	email: 'name@email.com',
	color: '#027BFF',
};

const SMALL_WORDS = ['of', 'the', 'a', 'an', 'in', 'on', 'to', 'by', 'from'];

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

function label(name) {
	if (LABELS[name]) return LABELS[name];

	return name
		.replace(/_id$/, '')
		.split('_')
		.map((word, index) => (index > 0 && SMALL_WORDS.includes(word) ? word : capitalize(word)))
		.join(' ');
}

/** n8n wants the description of a boolean to start with Whether, and none to end with a period. */
function describe(text, type) {
	text = (text || '').trim().replace(/\.$/, '');
	if (type !== 'boolean' || !text) return text;

	const [question, ...rest] = text.split('?');
	const asked = question.match(/^(Is|Can) (the created user|the \w+|this \w+|users) (.*)$/);
	const statement = asked
		? `Whether ${asked[2]} ${asked[1].toLowerCase()} ${asked[3]}`
		: `Whether to ${question.charAt(0).toLowerCase()}${question.slice(1)}`;
	const more = rest.join('?').trim();

	if (!more) return statement;

	return more.startsWith('(') ? `${statement} ${more}` : `${statement}. ${more}`;
}

function parameter(name, schema, where, required, resource) {
	const search = name === 'folder_id' || name === 'parent_folder_id' ? FOLDER_SEARCHES[resource] : SEARCHES[name];
	const spec = { name, label: label(name), in: where, type: 'string' };

	if (schema.type === 'file') spec.type = 'file';
	else if (schema.enum) {
		spec.type = 'options';
		spec.options = schema.enum;
	} else if (schema.type === 'boolean') spec.type = 'boolean';
	else if (search) {
		spec.type = 'locator';
		spec.search = search;
		if (schema.type === 'integer') spec.integer = true;
	} else if (schema.type === 'integer' || schema.type === 'number') spec.type = 'number';
	else if (schema.type === 'array' && schema.items && schema.items.type) {
		spec.type = 'list';
		if (schema.items.type === 'integer') spec.integer = true;
	} else if (schema.type === 'object' || schema.type === 'array' || schema.$ref) spec.type = 'json';

	if (required) spec.required = true;

	const description = describe(schema.description, spec.type);
	if (description) spec.description = description;
	if (EXAMPLES[name]) spec.placeholder = `e.g. ${EXAMPLES[name]}`;
	if (schema.default !== undefined) spec.default = schema.default;
	else if (spec.type === 'boolean' && name === 'enabled') spec.default = true;
	if (name === 'password') spec.password = true;

	return spec;
}

function parameters(operation, resource, definitions) {
	const specs = [];

	for (const param of operation.parameters || []) {
		if (param.in === 'header') continue;
		if (param.in !== 'body') {
			const where = { path: 'path', query: 'query', formData: 'form' }[param.in];
			specs.push(parameter(param.name, param, where, param.required, resource));
			continue;
		}

		const schema = param.schema.$ref ? definitions[param.schema.$ref.split('/').pop()] : param.schema;
		for (const [name, property] of Object.entries(schema.properties)) {
			specs.push(parameter(name, property, 'body', (schema.required || []).includes(name), resource));
		}
	}

	return specs;
}

const source = process.argv[2];
if (!source) {
	console.error('Usage: npm run generate -- <path to resources/api/schema.json of Obscreen Studio>');
	process.exit(1);
}

const schema = JSON.parse(readFileSync(source, 'utf8'));
const known = new Set([...Object.keys(OPERATIONS), ...Object.keys(HAND_WRITTEN)]);
const operations = [];
const extras = [];

for (const [url, methods] of Object.entries(schema.paths)) {
	for (const [method, operation] of Object.entries(methods)) {
		const id = operation.operationId;

		if (!known.delete(id)) {
			console.error(`${id} (${method.toUpperCase()} ${url}) has no place in the node`);
			process.exitCode = 1;
			continue;
		}

		if (HAND_WRITTEN[id]) {
			const [resource, name, handled] = HAND_WRITTEN[id];
			const left =
				handled === '*'
					? []
					: parameters(operation, resource, schema.definitions).filter((spec) => !handled.includes(spec.name));
			if (left.length) {
				extras.push({ resource, operation: name, params: left.map((spec) => ({ ...spec, required: undefined })) });
			}
			continue;
		}

		const [resource, name, label, first = []] = OPERATIONS[id];
		const workingHours = /^set_\w+_working_hours$/.test(id);
		const specs = parameters(operation, resource, schema.definitions).filter(
			(spec) => !workingHours || spec.in === 'path',
		);

		operations.push({
			resource,
			operation: name,
			name: label,
			action: operation.summary,
			description: (operation.description || operation.summary).split('. ')[0].replace(/\.$/, ''),
			method: method.toUpperCase(),
			path: url,
			...(workingHours ? { workingHours } : {}),
			params: specs.map((spec) => (first.includes(spec.name) ? { ...spec, main: true } : spec)),
		});
	}
}

for (const id of known) {
	console.error(`${id} is no longer in the API`);
	process.exitCode = 1;
}

if (!process.exitCode) {
	const target = path.resolve(__dirname, '../nodes/Obscreen/actions/generic/operations.ts');
	const text = `// Generated by scripts/generate-operations.js from the API schema of Obscreen Studio, do not edit.
/* eslint-disable n8n-nodes-base/node-param-type-options-password-missing -- set by properties.ts */
import type { ExtraFields, GenericOperation } from './types';

export const genericOperations: GenericOperation[] = ${JSON.stringify(operations)};

export const extraFields: ExtraFields[] = ${JSON.stringify(extras)};
`;

	Promise.resolve(require('prettier').format(text, { ...require('../.prettierrc.js'), parser: 'typescript' })).then(
		(formatted) => {
			writeFileSync(target, formatted);
			console.log(`${operations.length} generated operations, ${extras.length} hand-written ones extended`);
		},
	);
}
