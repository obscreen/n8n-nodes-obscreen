import type { IExecuteFunctions } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import type { GenericParameter } from './types';

export function parseJson(
	this: IExecuteFunctions,
	value: unknown,
	label: string,
	itemIndex: number,
): unknown {
	if (typeof value !== 'string') return value;

	try {
		return JSON.parse(value);
	} catch {
		throw new NodeOperationError(this.getNode(), `"${label}" is not valid JSON`, { itemIndex });
	}
}

/** The items of a list written as an array, as JSON or separated by commas. */
function parseList(value: unknown): unknown[] {
	if (Array.isArray(value)) return value;

	const text = String(value ?? '').trim();
	if (text.startsWith('[')) return JSON.parse(text);

	return text
		.split(',')
		.map((item) => item.trim())
		.filter((item) => item !== '');
}

function isLocator(value: unknown): value is { value: unknown } {
	return typeof value === 'object' && value !== null && 'value' in value;
}

/** Whether the user left the field blank. */
export function isBlank(value: unknown): boolean {
	const raw = isLocator(value) ? value.value : value;

	return raw === undefined || raw === null || raw === '';
}

/**
 * Turns what the user entered into what the API takes. A field left blank among the additional ones
 * is cleared: 0 stands for no folder, no team and so on.
 */
export function readValue(
	this: IExecuteFunctions,
	param: GenericParameter,
	value: unknown,
	itemIndex: number,
): unknown {
	const number = (raw: unknown): number => {
		const parsed = Number(raw);
		if (Number.isNaN(parsed)) {
			throw new NodeOperationError(this.getNode(), `"${param.label}" must be a number, not "${raw}"`, {
				itemIndex,
			});
		}

		return parsed;
	};

	switch (param.type) {
		case 'locator': {
			const raw = isLocator(value) ? value.value : value;

			return param.integer ? number(raw || 0) : String(raw ?? '');
		}
		case 'number':
			return number(value);
		case 'list': {
			let items: unknown[];
			try {
				items = parseList(value);
			} catch {
				throw new NodeOperationError(this.getNode(), `"${param.label}" is not a valid list`, { itemIndex });
			}

			return param.integer ? items.map(number) : items;
		}
		case 'json':
			return parseJson.call(this, value, param.label, itemIndex);
		default:
			return value;
	}
}
