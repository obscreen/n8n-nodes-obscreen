import type { IExecuteFunctions, INodeProperties } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import { 
	executeApiRequest, 
	getResourceId,
	isValidCronExpression,
	validateDateTimeFormat,
	validateDateTimeFormatWithoutSeconds,
	validateTimeFormat,
	validateDayOfWeek,
	newResourceLocator
} from '../../utils';
import { parseJson } from '../generic/values';
export { searchSlides } from './search';

export const slideOperations: INodeProperties[] = [
	/**
	 * Operation
	 */
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['slides'],
			},
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Add a slide',
				action: 'Create slide',
			},
			{
				name: 'Delete',
				value: 'delete',
				description: 'Delete a slide',
				action: 'Delete slide',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a slide',
				action: 'Get slide',
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Get many slides',
				action: 'Get many slides',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update a slide',
				action: 'Update slide',
			},
			{
				name: 'Update Positions',
				value: 'updatePositions',
				description: 'Update positions of many slides',
				action: 'Update slide positions',
			},
		],
		default: 'get',
	},
	/**
	 * Slide Mode
	 */
	{
		displayName: 'Slide Mode',
		name: 'slideMode',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update', 'get', 'delete'],
			},
		},
		options: [
			{
				name: 'Regular',
				value: 'regular',
				description: 'Regular slide are displayed in the playlist in the order they are added',
				action: 'Regular slide',
			},
			{
				name: 'Notification',
				value: 'notification',
				description: 'Notification slide are displayed in the playlist at specific times',
				action: 'Notification slide',
			},
		],
		default: 'regular',
	},
];

export const slideParameters: INodeProperties[] = [
	/**
	 * Slide Selector
	 */
	newResourceLocator({
		displayName: 'Slide',
		name: 'slideId',
		label: 'slide',
		searchListMethod: 'searchSlides',
		show: {
			resource: ['slides'],
			operation: ['delete', 'get', 'update'],
		},
	}),
	/**
	 * Content Selector
	 */
	newResourceLocator({
		displayName: 'Content',
		label: 'content',
		name: 'contentId',
		searchListMethod: 'searchContents',
		show: {
			resource: ['slides'],
			operation: ['create', 'update'],
		},
	}),
	/**
	 * Playlist Selector
	 */
	newResourceLocator({
		displayName: 'Playlist',
		name: 'playlistId',
		label: 'playlist',
		searchListMethod: 'searchPlaylists',
		show: {
			resource: ['slides'],
			operation: ['create', 'update'],
		},
	}),
	/**
	 * Regular Start Scheduling Type
	 */
	{
		displayName: 'Scheduling Start',
		name: 'schedulingStart',
		type: 'options',
		options: [
			{
				name: 'Always in Loop',
				value: 'loop',
				description: 'Play continuously in loop',
			},
			{
				name: 'Cron',
				value: 'cron',
				description: 'Schedule using cron expressions',
			},
			{
				name: 'Date & Time',
				value: 'datetime',
				description: 'Schedule for specific date and time',
			},
			{
				name: 'Moment in Week',
				value: 'inweek',
				description: 'Schedule for specific days/time of week',
			},
		],
		default: 'loop',
		description: 'How the slide should be scheduled at start',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				slideMode: ['regular'],
			},
		},
	},
	/**
	 * Notification Start Scheduling Type
	 */
	{
		displayName: 'Scheduling Start',
		name: 'schedulingStart',
		type: 'options',
		options: [
			{
				name: 'Date & Time',
				value: 'datetime',
				description: 'Schedule for specific date and time',
			},
			{
				name: 'Cron',
				value: 'cron',
				description: 'Schedule using cron expression',
			},
		],
		default: 'datetime',
		description: 'How the notification should be scheduled',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				slideMode: ['notification'],
			},
		},
	},
	/**
	 * Date Time Start
	 */
	{
		displayName: 'Start Date Time',
		name: 'datetimeStart',
		type: 'dateTime',
		default: '',
		placeholder: 'e.g. 2024-01-15 09:00',
		description: 'Start date and time for scheduling (format: Y-m-d H:M)',
		hint: 'Seconds are ignored; Using the time zone configured in your instance',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				schedulingStart: ['datetime'],
			},
		},
	},
	/**
	 * Regular End Scheduling Type
	 */
	{
		displayName: 'Scheduling End',
		name: 'schedulingEnd',
		type: 'options',
		options: [
			{
				name: 'Date & Time',
				value: 'datetime',
				description: 'Schedule for specific date and time',
			},
			{
				name: 'Follow Loop',
				value: 'loop',
				description: 'Follow the loop of the playlist',
			},
		],
		default: 'loop',
		description: 'How the slide should be scheduled at end',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				slideMode: ['regular'],
				schedulingStart: ['datetime'],
			},
		},
	},
	/**
	 * Notification End Scheduling Type
	 */
	{
		displayName: 'Scheduling End',
		name: 'schedulingEnd',
		type: 'options',
		options: [
			{
				name: 'Date & Time',
				value: 'datetime',
				description: 'Hide notification at specific date and time',
			},
			{
				name: 'Duration',
				value: 'duration',
				description: 'Hide notification after specific duration',
			},
		],
		default: 'datetime',
		description: 'How the slide should be scheduled at end',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				slideMode: ['notification'],
				schedulingStart: ['datetime'],
			},
		},
	},
	/**
	 * Date Time End
	 */
	{
		displayName: 'End Date Time',
		name: 'datetimeEnd',
		type: 'dateTime',
		default: '',
		placeholder: 'e.g. 2024-01-15 09:00',
		description: 'End date and time for scheduling (format: Y-m-d H:M)',
		hint: 'Seconds are ignored; Using the time zone configured in your instance',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				schedulingStart: ['datetime'],
				schedulingEnd: ['datetime'],
			},
		},
	},
	/**
	 * Start Day Of Week
	 */
	{
		displayName: 'Start Day',
		name: 'dayStart',
		type: 'options',
		default: 1,
		description: 'Start day for inweek scheduling (1 for Monday to 7 for Sunday)',
        options: [
            { name: 'Monday', value: 1 },
            { name: 'Tuesday', value: 2 },
            { name: 'Wednesday', value: 3 },
            { name: 'Thursday', value: 4 },
            { name: 'Friday', value: 5 },
            { name: 'Saturday', value: 6 },
            { name: 'Sunday', value: 7 },
        ],
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				schedulingStart: ['inweek'],
			},
		},
	},
	/**
	 * Start Time
	 */
	{
		displayName: 'Start Time',
		name: 'timeStart',
		type: 'string',
		default: '09:00',
		validateType: 'time',
		placeholder: 'e.g. 09:00',
		description: 'Start time for inweek scheduling (format: H:M)',
		hint: 'Take into account the time zone configured in your Obscreen instance',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				schedulingStart: ['inweek'],
			},
		},
	},
	/**
	 * End Day Of Week
	 */
	{
		displayName: 'End Day',
		name: 'dayEnd',
		type: 'options',
		default: 1,
		description: 'End day for inweek scheduling (1 for Monday to 7 for Sunday)',
		options: [
			{ name: 'Monday', value: 1 },
			{ name: 'Tuesday', value: 2 },
			{ name: 'Wednesday', value: 3 },
			{ name: 'Thursday', value: 4 },
			{ name: 'Friday', value: 5 },
			{ name: 'Saturday', value: 6 },
			{ name: 'Sunday', value: 7 },
		],
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				schedulingStart: ['inweek'],
			},
		},
	},
	/**
	 * End Time
	 */
	{
		displayName: 'End Time',
		name: 'timeEnd',
		type: 'string',
		default: '17:00',
		placeholder: 'e.g. 17:00',
		validateType: 'time',
		description: 'End time for inweek scheduling (format: H:M)',
		hint: 'Take into account the time zone configured in your Obscreen instance',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				schedulingStart: ['inweek'],
			},
		},
	},
	/**
	 * Cron scheduling for notifications
	 */
	{
		displayName: 'Cron Start Expression',
		name: 'cronStart',
		type: 'string',
		default: '',
		placeholder: 'e.g. 0 9 * * 1',
		description: 'When the slide starts (format: minute hour day month weekday [year])',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				schedulingStart: ['cron'],
			},
		},
	},
	{
		displayName: 'Cron End Expression',
		name: 'cronEnd',
		type: 'string',
		default: '',
		placeholder: 'e.g. 0 18 * * 5',
		description: 'When the slide stops (format: minute hour day month weekday [year])',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				slideMode: ['regular'],
				schedulingStart: ['cron'],
			},
		},
	},
	/**
	 * Update positions
	 */
	{
		displayName: 'Slide Positions',
		name: 'positions',
		type: 'json',
		default: '',
		placeholder: 'e.g. {"123": 1, "456": 2}',
		description: 'JSON object with slide IDs as keys and their new positions as values',
		hint: 'JSON object with slide IDs as keys and their new positions as values (e.g. {"123": 1, "456": 2})',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['updatePositions'],
			},
		},
	},
	/**
	 * Duration Mode
	 */
	{
		displayName: 'Duration Mode',
		name: 'durationMode',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				slideMode: ['regular'],
			},
		},
		options: [
			{
				name: 'Fixed',
				value: 'manual',
				description: 'Use a fixed duration',
				action: 'Fixed duration',
			},
			{
				name: 'Delegate',
				value: 'delegate',
				description: 'Use the content\'s length (if applicable)',
				action: 'Delegate duration',
			},
			{
				name: 'Endless',
				value: 'infinite',
				description: 'Never ending',
				action: 'Endless',
			},
		],
		default: 'manual',
	},
	/** 
	 * Enabled Field
	 */
	{
		displayName: 'Enabled',
		name: 'enabled',
		type: 'boolean',
		default: true,
		description: 'Whether the slide should be enabled',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
			},
		},
	},
	/**
	 * Position Field
	 */
	{
		displayName: 'Position',
		name: 'position',
		type: 'number',
		default: 999,
		description: 'The position of the slide in the playlist',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				slideMode: ['regular'],
			},
		},
	},
	/**
	 * Regular Slide Duration Field
	 */
	{
		displayName: 'Duration',
		name: 'duration',
		type: 'number',
		default: 3,
		description: 'The duration of the slide in seconds',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				durationMode: ['manual'],
				slideMode: ['regular'],
			},
		},
	},
	/**
	 * Notification Slide Duration Field
	 */
	{
		displayName: 'Notification Duration',
		name: 'duration',
		type: 'number',
		default: 3,
		description: 'The duration of the notification in seconds',
		displayOptions: {
			show: {
				resource: ['slides'],
				operation: ['create', 'update'],
				schedulingEnd: ['duration'],
				slideMode: ['notification'],
			},
		},
	},
];

async function getAllSlides(this: IExecuteFunctions, itemIndex: number): Promise<any> {
	const endpoint = '/api/slides';
	return await executeApiRequest.call(this, 'GET', endpoint);
}

export async function executeSlideOperation(
	this: IExecuteFunctions,
	itemIndex: number,
	resource: string,
	operation: string,
): Promise<any> {
	const resourceOperations: Record<string, Function> = {
		create: createSlide,
		delete: deleteSlide,
		get: getSlide,
		getAll: getAllSlides,
		update: updateSlide,
		updatePositions: updateSlidePositions,
	};

	const operationFunction = resourceOperations[operation];
	if (!operationFunction) {
		throw new NodeOperationError(this.getNode(), `The operation "${operation}" is not supported`, { itemIndex });
	}

	return await operationFunction.call(this, itemIndex, resource, operation);
}

async function createSlide(
	this: IExecuteFunctions,
	itemIndex: number,
	resource: string,
	operation: string
): Promise<any> {
	const contentIdValue = this.getNodeParameter('contentId', itemIndex, '') as any;
	const contentId = parseInt(getResourceId(contentIdValue), 10);
	const playlistIdValue = this.getNodeParameter('playlistId', itemIndex, '') as any;
	const playlistId = getResourceId(playlistIdValue);
	const schedulingStart = this.getNodeParameter('schedulingStart', itemIndex, 'loop') as string;
	const schedulingEnd = this.getNodeParameter('schedulingEnd', itemIndex, 'loop') as string;
	const slideMode = this.getNodeParameter('slideMode', itemIndex, 'regular') as string;
	const duration = this.getNodeParameter('duration', itemIndex, 3) as number;
	const position = this.getNodeParameter('position', itemIndex, 999) as number;
	const durationMode = this.getNodeParameter('durationMode', itemIndex, 'manual') as string;
	const enabled = this.getNodeParameter('enabled', itemIndex, true) as boolean;
	
	const body: Record<string, any> = {
		content_id: contentId,
		playlist_id: playlistId,
		scheduling: schedulingStart,
		duration: duration === null ? 3 : duration,
		position: position,
		duration_mode: durationMode,
		enabled: enabled.toString(),
	};

	if (schedulingStart === 'loop') {
		// do nothing
	} else if (schedulingStart === 'datetime') {
		let datetimeStart = this.getNodeParameter('datetimeStart', itemIndex, '') as string;
		
		if (datetimeStart) {
			datetimeStart = datetimeStart.replace('T', ' ');
			if (validateDateTimeFormat(datetimeStart)) {
				datetimeStart = datetimeStart.slice(0, -3);
			}
			if (!validateDateTimeFormatWithoutSeconds(datetimeStart)) {
				throw new NodeOperationError(this.getNode(), 'Invalid start datetime format. Use Y-m-d H:M format (e.g. 2024-01-15 09:00)');
			}
			body.datetime_start = datetimeStart;
		}
	} else if (schedulingStart === 'inweek') {
		const dayStart = this.getNodeParameter('dayStart', itemIndex, 1) as number;
		const dayEnd = this.getNodeParameter('dayEnd', itemIndex, 5) as number;
		const timeStart = this.getNodeParameter('timeStart', itemIndex, '') as string;
		const timeEnd = this.getNodeParameter('timeEnd', itemIndex, '') as string;

		if (!validateDayOfWeek(dayStart)) {
			throw new NodeOperationError(this.getNode(), 'Start day must be between 1 (Monday) and 7 (Sunday)');
		}
		
		if (!validateDayOfWeek(dayEnd)) {
			throw new NodeOperationError(this.getNode(), 'End day must be between 1 (Monday) and 7 (Sunday)');
		}
		
		if (!timeStart || !validateTimeFormat(timeStart)) {
			throw new NodeOperationError(this.getNode(), 'Invalid start time format. Use H:M format (e.g. 09:00)');
		}
		
		if (!timeEnd || !validateTimeFormat(timeEnd)) {
			throw new NodeOperationError(this.getNode(), 'Invalid end time format. Use H:M format (e.g. 17:00)');
		}

		body.day_start = dayStart;
		body.day_end = dayEnd;
		body.time_start = timeStart;
		body.time_end = timeEnd;
	}else if (schedulingStart === 'cron') {
		const cronStart = this.getNodeParameter('cronStart', itemIndex, '') as string;
		
		if (cronStart) {
			if (!isValidCronExpression(cronStart)) {
				throw new NodeOperationError(this.getNode(), 'Invalid cron expression format. Use minute hour day month weekday [year]');
			}
			body.cron_start = cronStart;
		}

		const cronEnd = this.getNodeParameter('cronEnd', itemIndex, '') as string;

		if (cronEnd) {
			if (!isValidCronExpression(cronEnd)) {
				throw new NodeOperationError(this.getNode(), 'Invalid cron expression format. Use minute hour day month weekday [year]');
			}
			body.cron_end = cronEnd;
		}
	}

	// Add scheduling-specific parameters
	if (schedulingEnd === 'datetime') {
		let datetimeEnd = this.getNodeParameter('datetimeEnd', itemIndex, '') as string;
		
		if (datetimeEnd) {
			datetimeEnd = datetimeEnd.replace('T', ' ');
			if (validateDateTimeFormat(datetimeEnd)) {
				datetimeEnd = datetimeEnd.slice(0, -3);
			}
			if (!validateDateTimeFormatWithoutSeconds(datetimeEnd)) {
				throw new NodeOperationError(this.getNode(), 'Invalid end datetime format. Use Y-m-d H:M format (e.g. 2024-01-15 17:00)');
			}
			body.datetime_end = datetimeEnd;
		}
	}

	const endpoint = slideMode === 'regular' ? '/api/slides' : '/api/notifications';

	const response = await executeApiRequest.call(this, 'POST', endpoint, body);
	return response;
}

async function deleteSlide(
	this: IExecuteFunctions,
	itemIndex: number,
	resource: string,
	operation: string
): Promise<any> {
	const slideIdValue = this.getNodeParameter('slideId', itemIndex, '') as any;
	const slideId = getResourceId(slideIdValue);

	const slideMode = this.getNodeParameter('slideMode', itemIndex, 'regular') as string;
	const endpoint = `/api/${slideMode === 'regular' ? 'slides' : 'notifications'}/${slideId}`;
	await executeApiRequest.call(this, 'DELETE', endpoint);
	return { deleted: true };
}

async function getSlide(
	this: IExecuteFunctions,
	itemIndex: number,
	resource: string,
	operation: string
): Promise<any> {
	const slideIdValue = this.getNodeParameter('slideId', itemIndex, '') as any;
	const slideId = getResourceId(slideIdValue);

	const slideMode = this.getNodeParameter('slideMode', itemIndex, 'regular') as string;
	const endpoint = `/api/${slideMode === 'regular' ? 'slides' : 'notifications'}/${slideId}`;
	const response = await executeApiRequest.call(this, 'GET', endpoint);
	return response;
}

async function updateSlide(
	this: IExecuteFunctions,
	itemIndex: number,
	resource: string,
	operation: string
): Promise<any> {
	const contentIdValue = this.getNodeParameter('contentId', itemIndex, '') as any;
	const contentId = parseInt(getResourceId(contentIdValue), 10);
	const playlistIdValue = this.getNodeParameter('playlistId', itemIndex, '') as any;
	const playlistId = getResourceId(playlistIdValue);
	const slideIdValue = this.getNodeParameter('slideId', itemIndex, '') as any;
	const slideId = getResourceId(slideIdValue);
	const schedulingStart = this.getNodeParameter('schedulingStart', itemIndex, 'loop') as string;
	const schedulingEnd = this.getNodeParameter('schedulingEnd', itemIndex, 'loop') as string;
	const slideMode = this.getNodeParameter('slideMode', itemIndex, 'regular') as string;
	const duration = this.getNodeParameter('duration', itemIndex, 3) as number;
	const position = this.getNodeParameter('position', itemIndex, 999) as number;
	const durationMode = this.getNodeParameter('durationMode', itemIndex, 'manual') as string;
	const enabled = this.getNodeParameter('enabled', itemIndex, true) as boolean;
	const body: Record<string, any> = {
		content_id: contentId,
		playlist_id: playlistId,
		scheduling: schedulingStart,
		duration: duration,
		position: position,
		duration_mode: durationMode,
		enabled: enabled.toString(),
	};

	if (schedulingStart === 'loop') {
		// do nothing
	} else if (schedulingStart === 'datetime') {
		let datetimeStart = this.getNodeParameter('datetimeStart', itemIndex, '') as string;
		
		if (datetimeStart) {
			datetimeStart = datetimeStart.replace('T', ' ');
			if (validateDateTimeFormat(datetimeStart)) {
				datetimeStart = datetimeStart.slice(0, -3);
			}
			if (!validateDateTimeFormatWithoutSeconds(datetimeStart)) {
				throw new NodeOperationError(this.getNode(), 'Invalid start datetime format. Use Y-m-d H:M format (e.g. 2024-01-15 09:00)');
			}
			body.datetime_start = datetimeStart;
		}
	} else if (schedulingStart === 'inweek') {
		const dayStart = this.getNodeParameter('dayStart', itemIndex, 1) as number;
		const dayEnd = this.getNodeParameter('dayEnd', itemIndex, 5) as number;
		const timeStart = this.getNodeParameter('timeStart', itemIndex, '') as string;
		const timeEnd = this.getNodeParameter('timeEnd', itemIndex, '') as string;

		if (!validateDayOfWeek(dayStart)) {
			throw new NodeOperationError(this.getNode(), 'Start day must be between 1 (Monday) and 7 (Sunday)');
		}
		
		if (!validateDayOfWeek(dayEnd)) {
			throw new NodeOperationError(this.getNode(), 'End day must be between 1 (Monday) and 7 (Sunday)');
		}
		
		if (!timeStart || !validateTimeFormat(timeStart)) {
			throw new NodeOperationError(this.getNode(), 'Invalid start time format. Use H:M format (e.g. 09:00)');
		}
		
		if (!timeEnd || !validateTimeFormat(timeEnd)) {
			throw new NodeOperationError(this.getNode(), 'Invalid end time format. Use H:M format (e.g. 17:00)');
		}

		body.day_start = dayStart;
		body.day_end = dayEnd;
		body.time_start = timeStart;
		body.time_end = timeEnd;
	}else if (schedulingStart === 'cron') {
		const cronStart = this.getNodeParameter('cronStart', itemIndex, '') as string;
		
		if (cronStart) {
			if (!isValidCronExpression(cronStart)) {
				throw new NodeOperationError(this.getNode(), 'Invalid cron expression format. Use minute hour day month weekday [year]');
			}
			body.cron_start = cronStart;
		}

		const cronEnd = this.getNodeParameter('cronEnd', itemIndex, '') as string;

		if (cronEnd) {
			if (!isValidCronExpression(cronEnd)) {
				throw new NodeOperationError(this.getNode(), 'Invalid cron expression format. Use minute hour day month weekday [year]');
			}
			body.cron_end = cronEnd;
		}
	}

	// Add scheduling-specific parameters
	if (schedulingEnd === 'datetime') {
		let datetimeEnd = this.getNodeParameter('datetimeEnd', itemIndex, '') as string;
		
		if (datetimeEnd) {
			datetimeEnd = datetimeEnd.replace('T', ' ');
			if (validateDateTimeFormat(datetimeEnd)) {
				datetimeEnd = datetimeEnd.slice(0, -3);
			}
			if (!validateDateTimeFormatWithoutSeconds(datetimeEnd)) {
				throw new NodeOperationError(this.getNode(), 'Invalid end datetime format. Use Y-m-d H:M format (e.g. 2024-01-15 17:00)');
			}
			body.datetime_end = datetimeEnd;
		}
	}

	const endpoint = `/api/${slideMode === 'regular' ? 'slides' : 'notifications'}/${slideId}`;

	const response = await executeApiRequest.call(this, 'PUT', endpoint, body);
	return response;
}

async function updateSlidePositions(
	this: IExecuteFunctions,
	itemIndex: number,
	resource: string,
	operation: string
): Promise<any> {
	const positions = parseJson.call(
		this,
		this.getNodeParameter('positions', itemIndex, ''),
		'Slide Positions',
		itemIndex,
	);

	return await executeApiRequest.call(this, 'POST', '/api/slides/positions', { positions });
}
