import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

// Import actions from modular structure
import { contentOperations, contentParameters, executeContentOperation, searchContents, searchContentTypes } from './actions/content/contents';
import { contentFolderOperations, contentFolderParameters, executeContentFolderOperation, searchFolders } from './actions/contentFolder/contentFolders';
import { playlistOperations, playlistParameters, executePlaylistOperation, playlistCreateMappingColumns, playlistUpdateMappingColumns, searchPlaylists } from './actions/playlist/playlists';
import { slideOperations, slideParameters, executeSlideOperation, searchSlides } from './actions/slide/slides';
import { processOperations, processParameters, executeProcessOperation } from './actions/process/process';
import { executeGenericOperation, findGenericOperation } from './actions/generic/execute';
import { genericOperationSelector, genericParameters, withGenericOperations } from './actions/generic/properties';
import { genericSearches } from './actions/generic/search';
import { newResourceLocator, toItems, useWorkspace } from './utils';

/** The operations written by hand, which keep the fields of the first versions of the node. */
const HAND_WRITTEN: Record<
	string,
	(this: IExecuteFunctions, itemIndex: number, resource: string, operation: string) => Promise<any>
> = {
	contents: executeContentOperation,
	contentFolders: executeContentFolderOperation,
	playlists: executePlaylistOperation,
	slides: executeSlideOperation,
	process: executeProcessOperation,
};

export class Obscreen implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Obscreen',
		name: 'obscreen',
		icon: 'file:obscreen.svg',
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Automate digital signage using Obscreen',
		defaults: {
			name: 'Obscreen',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'obscreenApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Authentication',
						value: 'authentication',
					},
					{
						name: 'Broadcast',
						value: 'broadcasts',
					},
					{
						name: 'Client',
						value: 'clients',
					},
					{
						name: 'Content',
						value: 'contents',
					},
					{
						name: 'Content Folder',
						value: 'contentFolders',
					},
					{
						name: 'License',
						value: 'license',
					},
					{
						name: 'Map Zone',
						value: 'zones',
					},
					{
						name: 'Notification',
						value: 'notifications',
					},
					{
						name: 'Playlist',
						value: 'playlists',
					},
					{
						name: 'Plugin',
						value: 'plugins',
					},
					{
						name: 'Process',
						value: 'process',
					},
					{
						name: 'Profile',
						value: 'profile',
					},
					{
						name: 'Screen',
						value: 'screens',
					},
					{
						name: 'Screen Folder',
						value: 'screenFolders',
					},
					{
						name: 'Search',
						value: 'search',
					},
					{
						name: 'Setting',
						value: 'settings',
					},
					{
						name: 'Single Sign-On',
						value: 'sso',
					},
					{
						name: 'Slide',
						value: 'slides',
					},
					{
						name: 'System',
						value: 'system',
					},
					{
						name: 'Team',
						value: 'teams',
					},
					{
						name: 'User',
						value: 'users',
					},
					{
						name: 'User Folder',
						value: 'userFolders',
					},
					{
						name: 'Workspace',
						value: 'workspaces',
					},
				],
				default: 'contents',
			},
			// Dynamic operation options based on resource selection
			...withGenericOperations('contents', contentOperations),
			...contentFolderOperations,
			...withGenericOperations('playlists', playlistOperations),
			...withGenericOperations('slides', slideOperations),
			...processOperations,
			genericOperationSelector('authentication'),
			genericOperationSelector('broadcasts'),
			genericOperationSelector('clients'),
			genericOperationSelector('license'),
			genericOperationSelector('zones'),
			genericOperationSelector('notifications'),
			genericOperationSelector('plugins'),
			genericOperationSelector('profile'),
			genericOperationSelector('screens'),
			genericOperationSelector('screenFolders'),
			genericOperationSelector('search'),
			genericOperationSelector('settings'),
			genericOperationSelector('sso'),
			genericOperationSelector('system'),
			genericOperationSelector('teams'),
			genericOperationSelector('users'),
			genericOperationSelector('userFolders'),
			genericOperationSelector('workspaces'),
			// Dynamic parameters based on resource and operation selections
			...contentParameters,
			...contentFolderParameters,
			...playlistParameters,
			...slideParameters,
			...processParameters,
			...genericParameters,
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				options: [
					{
						...newResourceLocator({
							displayName: 'Workspace',
							name: 'workspace',
							label: 'workspace',
							searchListMethod: 'searchWorkspaces',
						}),
						description: 'The workspace to work in, the default one of the API key when omitted',
					},
				],
			},
		],
	};

	methods = {
		listSearch: {
			searchPlaylists,
			searchContents,
			searchContentTypes,
			searchSlides,
			searchFolders,
			...genericSearches,
		},
		resourceMapping: {
			playlistCreateMappingColumns,
			playlistUpdateMappingColumns,
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		
		const resource = this.getNodeParameter('resource', 0, 'contents') as string;

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i, 'get') as string;

				useWorkspace.call(this, i);

				const generic = findGenericOperation(resource, operation);
				let result: any;

				if (generic) {
					result = await executeGenericOperation.call(this, generic, i);
				} else if (HAND_WRITTEN[resource]) {
					result = await HAND_WRITTEN[resource].call(this, i, resource, operation);
				} else {
					throw new NodeOperationError(this.getNode(), `The resource "${resource}" is not supported`, {
						itemIndex: i,
					});
				}

				returnData.push(...toItems(result, i));
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: error.message },
						pairedItem: i,
					});
				} else {
					if (error.context) {
						error.context.itemIndex = i;
						throw error;
					}
					throw new NodeOperationError(this.getNode(), error, {
						itemIndex: i,
					});
				}
			}
		}

		return [returnData];
	}
}
