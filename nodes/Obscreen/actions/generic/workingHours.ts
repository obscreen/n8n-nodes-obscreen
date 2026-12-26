import type { IExecuteFunctions, INodeProperties } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import { parseJson } from './values';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

interface TimeRange {
	from: string;
	to: string;
}

export function workingHoursProperties(show: Record<string, string[]>): INodeProperties[] {
	const from: INodeProperties = {
		displayName: 'From',
		name: 'from',
		type: 'string',
		default: '09:00',
		placeholder: 'e.g. 09:00',
		description: 'When the screens start playing (format: HH:MM)',
	};
	const to: INodeProperties = {
		displayName: 'To',
		name: 'to',
		type: 'string',
		default: '18:00',
		placeholder: 'e.g. 18:00',
		description: 'When the screens stop playing (format: HH:MM). A range ending before it starts runs into the next day, one ending as it starts lasts 24 hours.',
	};

	return [
		{
			displayName: 'Specify Hours',
			name: 'hoursMode',
			type: 'options',
			options: [
				{ name: 'Using Fields Below', value: 'fields' },
				{ name: 'Using JSON', value: 'json' },
			],
			default: 'fields',
			displayOptions: { show },
		},
		{
			displayName: 'Working Hours',
			name: 'hoursJson',
			type: 'json',
			default: '{\n  "days": [[], [], [], [], [], [], []]\n}',
			description: 'The working hours in the format the Get Working Hours operation gives them',
			displayOptions: { show: { ...show, hoursMode: ['json'] } },
		},
		{
			displayName: 'Follow These Hours',
			name: 'hoursEnabled',
			type: 'boolean',
			default: true,
			description: 'Whether to follow these hours. The screens play around the clock otherwise.',
			displayOptions: { show: { ...show, hoursMode: ['fields'] } },
		},
		{
			displayName: 'Show Notifications Outside Hours',
			name: 'hoursNotifications',
			type: 'boolean',
			default: false,
			description: 'Whether to still show the notifications outside of the hours',
			displayOptions: { show: { ...show, hoursMode: ['fields'] } },
		},
		{
			displayName: 'Week',
			name: 'hoursWeek',
			type: 'fixedCollection',
			typeOptions: { multipleValues: true },
			placeholder: 'Add Time Range',
			default: {},
			description: 'When the screens play. A day without any time range is a day off.',
			options: [
				{
					name: 'ranges',
					displayName: 'Time Range',
					values: [
						{
							displayName: 'Days',
							name: 'days',
							type: 'multiOptions',
							options: DAYS.map((name, value) => ({ name, value })),
							default: [0, 1, 2, 3, 4],
						},
						from,
						to,
					],
				},
			],
			displayOptions: { show: { ...show, hoursMode: ['fields'] } },
		},
		{
			displayName: 'Special Days',
			name: 'hoursSpecial',
			type: 'fixedCollection',
			typeOptions: { multipleValues: true },
			placeholder: 'Add Special Day',
			default: {},
			description: 'Dates replacing the hours of their weekday, like holidays',
			options: [
				{
					name: 'ranges',
					displayName: 'Special Day',
					values: [
						{
							displayName: 'Date',
							name: 'date',
							type: 'string',
							default: '',
							placeholder: 'e.g. 2027-01-01',
							description: 'The date (format: YYYY-MM-DD)',
						},
						{
							displayName: 'Day Off',
							name: 'off',
							type: 'boolean',
							default: true,
							description: 'Whether the screens stay off that day',
						},
						{ ...from, displayOptions: { show: { off: [false] } } },
						{ ...to, displayOptions: { show: { off: [false] } } },
					],
				},
			],
			displayOptions: { show: { ...show, hoursMode: ['fields'] } },
		},
	];
}

export function readWorkingHours(this: IExecuteFunctions, itemIndex: number): Record<string, unknown> {
	if (this.getNodeParameter('hoursMode', itemIndex, 'fields') === 'json') {
		return parseJson.call(
			this,
			this.getNodeParameter('hoursJson', itemIndex, '{}'),
			'Working Hours',
			itemIndex,
		) as Record<string, unknown>;
	}

	const range = (entry: any): TimeRange => {
		if (!TIME.test(entry.from) || !TIME.test(entry.to)) {
			throw new NodeOperationError(
				this.getNode(),
				`Invalid time range "${entry.from}" to "${entry.to}". Use the HH:MM format (e.g. 09:00)`,
				{ itemIndex },
			);
		}

		return { from: entry.from, to: entry.to };
	};
	const entries = (name: string): any[] =>
		((this.getNodeParameter(name, itemIndex, {}) as any).ranges as any[]) ?? [];

	const days: TimeRange[][] = DAYS.map(() => []);
	for (const entry of entries('hoursWeek')) {
		for (const day of entry.days) days[Number(day)].push(range(entry));
	}

	const special = new Map<string, TimeRange[]>();
	for (const entry of entries('hoursSpecial')) {
		const date = String(entry.date).slice(0, 10);
		const ranges = special.get(date) ?? [];
		if (!entry.off) ranges.push(range(entry));
		special.set(date, ranges);
	}

	return {
		enabled: this.getNodeParameter('hoursEnabled', itemIndex, true),
		notifications: this.getNodeParameter('hoursNotifications', itemIndex, false),
		days,
		special: [...special].map(([date, ranges]) => ({ date, ranges })),
	};
}
