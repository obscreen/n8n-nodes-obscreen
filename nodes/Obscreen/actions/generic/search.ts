import type { ILoadOptionsFunctions, INodeListSearchItems, INodeListSearchResult } from 'n8n-workflow';

const SEARCH_LIMIT = 50;

type Search = (this: ILoadOptionsFunctions, query?: string) => Promise<INodeListSearchResult>;

/** Lists what an endpoint gives, narrowed to the names holding what the user types. */
function searchIn(
	endpoint: string,
	toItem: (entry: any) => INodeListSearchItems,
	read: (body: any) => any[] = (body) => body,
): Search {
	return async function (this: ILoadOptionsFunctions, query?: string): Promise<INodeListSearchResult> {
		const credentials = (await this.getCredentials('obscreenApi')) as { instanceUrl?: string };
		const response = await this.helpers.httpRequestWithAuthentication.call(this, 'obscreenApi', {
			method: 'GET',
			url: `${credentials.instanceUrl?.replace(/\/$/, '') ?? ''}${endpoint}`,
			json: true,
			skipSslCertificateValidation: true,
		});
		const needle = query?.toLowerCase() ?? '';
		const entries = read(response);

		return {
			results: (Array.isArray(entries) ? entries : [])
				.map(toItem)
				.filter((item) => item.name.toLowerCase().includes(needle))
				.slice(0, SEARCH_LIMIT),
		};
	};
}

/** The folders by path, which tells apart those of the same name. */
export const searchFoldersIn = (endpoint: string): Search =>
	searchIn(
		endpoint,
		(folder) => ({ name: folder.path || folder.name, value: folder.id }),
		(folders) => [{ path: '/ (Root)', id: 0 }, ...folders],
	);

const named =
	(kind: string) =>
	(entry: any): INodeListSearchItems => ({ name: entry.name || `${kind} ${entry.id}`, value: entry.id });

export const genericSearches: Record<string, Search> = {
	searchScreens: searchIn('/api/screens', named('Screen')),
	searchScreenFolders: searchFoldersIn('/api/screens/folders'),
	searchBroadcasts: searchIn('/api/broadcasts', named('Broadcast')),
	searchClients: searchIn(
		'/api/clients',
		(client) => ({
			name: client.hostname || client.browser_name || `Client ${client.id}`,
			value: client.id,
		}),
		(body) => body.clients,
	),
	searchZones: searchIn('/api/zones', named('Zone')),
	searchWorkspaces: searchIn('/api/workspaces', named('Workspace')),
	searchUsers: searchIn('/api/users', (user) => ({ name: user.username, value: user.id })),
	searchUserFolders: searchFoldersIn('/api/users/folders'),
	searchTeams: searchIn('/api/teams', named('Team')),
	searchPlugins: searchIn('/api/plugins', (plugin) => ({ name: plugin.id, value: plugin.id })),
	searchTemplates: searchIn(
		'/api/contents/templates',
		(template) => ({ name: template.name || template.key, value: template.key }),
		(body) => body.templates,
	),
};
