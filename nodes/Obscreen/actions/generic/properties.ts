import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { newResourceLocator } from '../../utils';
import { extraFields, genericOperations } from './operations';
import type { GenericParameter } from './types';
import { workingHoursProperties } from './workingHours';

const ACRONYMS: Record<string, string> = {
	ios: 'iOS',
	ios_tv: 'iOS TV',
	mac_os: 'macOS',
	lg_web_os: 'LG webOS',
	tizen_os: 'Tizen OS',
	oidc: 'OpenID Connect',
	saml: 'SAML',
	ldap: 'LDAP',
	android_tv: 'Android TV',
	fire_tv: 'Fire TV',
};

function optionName(value: string): string {
	return (
		ACRONYMS[value] ??
		value
			.replace(/^ROLE_/, '')
			.toLowerCase()
			.split('_')
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(' ')
	);
}

function byName(a: { name: string }, b: { name: string }): number {
	return a.name.localeCompare(b.name);
}

/** The name of a parameter in the node, the one of the API in camel case. */
export function propertyName(param: GenericParameter): string {
	return param.name.replace(/_(\w)/g, (_, letter: string) => letter.toUpperCase());
}

/** Whether the parameter has a field of its own rather than being among the additional ones. */
export function isMain(param: GenericParameter): boolean {
	return Boolean(param.required || param.main);
}

function property(param: GenericParameter, name: string, show?: Record<string, string[]>): INodeProperties {
	const shared = {
		displayName: param.label,
		name,
		...(param.required ? { required: true } : {}),
		...(param.description ? { description: param.description } : {}),
		...(param.placeholder ? { placeholder: param.placeholder } : {}),
		...(show ? { displayOptions: { show } } : {}),
	};

	switch (param.type) {
		case 'locator':
			return {
				...newResourceLocator({
					displayName: param.label,
					name,
					label: param.label.toLowerCase(),
					searchListMethod: param.search as string,
					show,
				}),
				default: { mode: 'list', value: '' },
				...(param.required ? { required: true } : {}),
				...(param.description ? { description: param.description } : {}),
			};
		case 'options':
			return {
				...shared,
				type: 'options',
				options: (param.options ?? []).map((value) => ({ name: optionName(value), value })).sort(byName),
				default: param.default ?? param.options?.[0] ?? '',
			};
		case 'boolean':
			return { ...shared, type: 'boolean', default: param.default ?? false };
		case 'number':
			return { ...shared, type: 'number', default: param.default ?? 0 };
		case 'json':
			return { ...shared, type: 'json', default: param.name === 'tiles' ? '[]' : '{}' };
		case 'file':
			return {
				...shared,
				type: 'string',
				default: 'data',
				placeholder: 'e.g. data',
				description: 'Name of the binary property holding the file to upload',
			};
		case 'list':
			return {
				...shared,
				type: 'string',
				default: '',
				placeholder: 'e.g. 12, 15',
				description: `${param.description ?? param.label}, comma-separated or as an array`,
			};
		default:
			return {
				...shared,
				type: 'string',
				default: param.default ?? '',
				...(param.password ? { typeOptions: { password: true } } : {}),
			};
	}
}

function additionalFields(
	params: GenericParameter[],
	resource: string,
	operation: string,
	label: string,
): INodeProperties[] {
	if (params.length === 0) return [];

	return [
		{
			displayName: label,
			name: 'additionalFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: { show: { resource: [resource], operation: [operation] } },
			options: params
				.map((param) => property(param, param.name))
				.sort((a, b) => a.displayName.localeCompare(b.displayName)),
		},
	];
}

/** The operations of a resource the table declares, to list along the ones written by hand. */
export function genericOperationOptions(resource: string): INodePropertyOptions[] {
	return genericOperations
		.filter((operation) => operation.resource === resource)
		.map(({ name, operation, description, action }) => ({ name, value: operation, description, action }));
}

/** Adds the operations of the table to the ones written by hand. */
export function withGenericOperations(resource: string, properties: INodeProperties[]): INodeProperties[] {
	return properties.map((item) =>
		item.name === 'operation'
			? {
					...item,
					options: [...(item.options as INodePropertyOptions[]), ...genericOperationOptions(resource)].sort(byName),
				}
			: item,
	);
}

/** The operation selector of a resource which only has operations of the table. */
export function genericOperationSelector(resource: string): INodeProperties {
	const options = genericOperationOptions(resource).sort(byName);
	const initial =
		['getAll', 'get'].find((value) => options.some((option) => option.value === value)) ??
		options[0].value;

	return {
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: [resource] } },
		options,
		default: initial,
	};
}

export const genericParameters: INodeProperties[] = [
	...genericOperations.flatMap(({ resource, operation, method, params, workingHours }) => {
		const show = { resource: [resource], operation: [operation] };
		const label = method === 'GET' ? 'Filters' : operation.startsWith('update') ? 'Update Fields' : 'Additional Fields';

		return [
			...params.filter(isMain).map((param) => property(param, propertyName(param), show)),
			...(workingHours ? workingHoursProperties(show) : []),
			...additionalFields(params.filter((param) => !isMain(param)), resource, operation, label),
		];
	}),
	...extraFields.flatMap(({ resource, operation, params }) =>
		additionalFields(params, resource, operation, 'Additional Fields'),
	),
];
