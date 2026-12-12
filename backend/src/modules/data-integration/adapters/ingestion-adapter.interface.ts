export type SourceType = 'gtm' | 'facebook_pixel' | 'shopify';

export interface AdapterParams {
    userId: string;
    config?: any;
}

export interface RawEvent {
    eventType: string;
    eventData: Record<string, any>;
    timestamp: Date;
}

export interface IngestedEvent extends RawEvent {
    source: SourceType;
    externalEventId: string;
}

export interface IngestionAdapter {
    readonly sourceType: SourceType;
    testConnection(params: AdapterParams): Promise<{ success: boolean; message: string }>;
    fetchEvents(params: AdapterParams): Promise<IngestedEvent[]>;
    getEventId(event: RawEvent): string;
}

export function uniqueEventId(...parts: unknown[]): string {
    if (parts.some(part => part === undefined || part === null || part === '')) {
        throw new Error('Invalid part data')
    }
    return parts.join(':');
}