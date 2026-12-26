import type { IExecuteFunctions } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import { buildApiUrl, executeApiRequest, newFormData } from '../../utils';
import { extraFields, genericOperations } from './operations';
import { isMain, propertyName } from './properties';
import type { GenericOperation, GenericParameter } from './types';
import { isBlank, readValue } from './values';
import { readWorkingHours } from './workingHours';

interface Fields {
	path: Record<string, unknown>;
	query: Record<string, unknown>;
	/** The body, the files being the names of their binary properties. */
	body: Record<string, unknown>;
	files: Record<string, string>;
}

export function findGenericOperation(resource: string, operation: string): GenericOperation | undefined {
	return genericOperations.find((item) => item.resource === resource && item.operation === operation);
}

function collect(this: IExecuteFunctions, params: GenericParameter[], itemIndex: number): Fields {
	const fields: Fields = { path: {}, query: {}, body: {}, files: {} };
	const additional = this.getNodeParameter('additionalFields', itemIndex, {}) as Record<string, unknown>;

	for (const param of params) {
		let value: unknown;

		if (isMain(param)) {
			value = this.getNodeParameter(propertyName(param), itemIndex, '');
			if (isBlank(value)) {
				if (!param.required) continue;
				throw new NodeOperationError(this.getNode(), `"${param.label}" is required`, { itemIndex });
			}
		} else {
			if (!(param.name in additional)) continue;
			value = additional[param.name];
		}

		if (param.type === 'file') {
			fields.files[param.name] = String(value);
		} else {
			const target = { path: fields.path, query: fields.query, body: fields.body, form: fields.body }[param.in];
			target[param.name] = readValue.call(this, param, value, itemIndex);
		}
	}

	return fields;
}

/** Sends the fields as JSON, or as a form when there are files. */
async function send(
	this: IExecuteFunctions,
	method: GenericOperation['method'],
	url: string,
	{ query, body, files }: Fields,
	itemIndex: number,
): Promise<any> {
	const target = buildApiUrl(url, query);

	if (Object.keys(files).length > 0) {
		const form = newFormData.call(this);
		for (const [name, value] of Object.entries(body)) {
			form.append(name, typeof value === 'object' ? JSON.stringify(value) : String(value));
		}
		for (const [name, binaryProperty] of Object.entries(files)) {
			await appendFile.call(this, form, name, binaryProperty, itemIndex);
		}

		return await executeApiRequest.call(this, method, target, form, true);
	}

	return await executeApiRequest.call(
		this,
		method,
		target,
		Object.keys(body).length > 0 ? body : undefined,
	);
}

export async function appendFile(
	this: IExecuteFunctions,
	form: any,
	name: string,
	binaryProperty: string,
	itemIndex: number,
): Promise<void> {
	const { fileName, mimeType } = this.helpers.assertBinaryData(itemIndex, binaryProperty);
	const buffer = await this.helpers.getBinaryDataBuffer(itemIndex, binaryProperty);

	form.append(name, buffer, {
		filename: fileName || 'file',
		contentType: mimeType || 'application/octet-stream',
		knownLength: buffer.length,
	});
}

export async function executeGenericOperation(
	this: IExecuteFunctions,
	operation: GenericOperation,
	itemIndex: number,
): Promise<any> {
	const fields = collect.call(this, operation.params, itemIndex);
	const url = operation.path.replace(/\{(\w+)\}/g, (_, name: string) =>
		encodeURIComponent(String(fields.path[name])),
	);

	if (operation.workingHours) fields.body = readWorkingHours.call(this, itemIndex);

	const result = await send.call(this, operation.method, url, fields, itemIndex);

	return operation.method === 'DELETE' && !result ? { deleted: true } : result;
}

/** Sends the request of an operation written by hand along with its additional fields. */
export async function requestWithExtraFields(
	this: IExecuteFunctions,
	method: GenericOperation['method'],
	url: string,
	body: Record<string, unknown>,
	itemIndex: number,
): Promise<any> {
	const fields = readExtraFields.call(this, itemIndex);

	return await send.call(this, method, url, { ...fields, body: { ...body, ...fields.body } }, itemIndex);
}

/** The additional fields of the operation being run, when it is one written by hand. */
export function readExtraFields(this: IExecuteFunctions, itemIndex: number): Fields {
	const resource = this.getNodeParameter('resource', itemIndex) as string;
	const operation = this.getNodeParameter('operation', itemIndex) as string;
	const extra = extraFields.find((item) => item.resource === resource && item.operation === operation);

	return collect.call(this, extra?.params ?? [], itemIndex);
}
