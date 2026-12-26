export interface GenericParameter {
	/** The name the API gives it. */
	name: string;
	label: string;
	in: 'path' | 'query' | 'body' | 'form';
	type: 'string' | 'number' | 'boolean' | 'options' | 'list' | 'json' | 'locator' | 'file';
	required?: boolean;
	/** Shown first although it is optional, instead of among the additional fields. */
	main?: boolean;
	/** The ids are numbers. */
	integer?: boolean;
	search?: string;
	options?: string[];
	description?: string;
	placeholder?: string;
	default?: string | number | boolean;
	password?: boolean;
}

export interface GenericOperation {
	resource: string;
	operation: string;
	name: string;
	action: string;
	description: string;
	method: 'GET' | 'POST' | 'PUT' | 'DELETE';
	path: string;
	/** Its body is a week of working hours, which has fields of its own. */
	workingHours?: boolean;
	params: GenericParameter[];
}

/** What the API accepts beyond the fields of an operation written by hand. */
export interface ExtraFields {
	resource: string;
	operation: string;
	params: GenericParameter[];
}
