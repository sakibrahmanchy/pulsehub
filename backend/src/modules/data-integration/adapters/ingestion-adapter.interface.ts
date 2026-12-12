export type SourceType = 'facebook_pixel' | 'gtm' | 'shopify';

export interface AdapterParams {
    userId: string;
    config: any;
}

export interface IngestedEvent {
    eventType: string;
    eventData: any;
    timestamp: Date;
    source: SourceType;
    eventId: string;
}

export interface IngestionAdapter {
    sourceType: SourceType;
    fetchEvents(params: AdapterParams): Promise<IngestedEvent[]>;
}

export function uniqueEventId(event, ...fields: string[]): string {
    const parts = [event.eventType];

    for (const field of fields) {
        const value = event.eventData[field];
        if (value) parts.push(value);
    }

    if (parts.length === 1) throw new Error('Event has no identity fields');

    return parts.join(':');
}