import type { IExecuteFunctions, INodeProperties } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import { executeApiRequest } from '../../utils';

export const processOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['process'],
			},
		},
		options: [
			{
				name: 'Refresh Player',
				value: 'refreshPlayer',
				description: 'Refresh player to apply changes',
				action: 'Refresh player',
			},
		],
		default: 'refreshPlayer',
	}
];

export const processParameters: INodeProperties[] = [];

export async function executeProcessOperation(
	this: IExecuteFunctions,
	itemIndex: number,
	resource: string,
	operation: string,
): Promise<any> {
	const resourceOperations: Record<string, Function> = {
		refreshPlayer: refreshPlayer,
	};

	const operationFunction = resourceOperations[operation];
	if (!operationFunction) {
		throw new NodeOperationError(this.getNode(), `The operation "${operation}" is not supported`, { itemIndex });
	}

	return await operationFunction.call(this, itemIndex, resource, operation);
}

async function refreshPlayer(
	this: IExecuteFunctions,
	itemIndex: number,
	resource: string,
	operation: string
): Promise<any> {
	const endpoint = '/api/screens/refresh';
	const response = await executeApiRequest.call(this, 'POST', endpoint);

	return response;
}
