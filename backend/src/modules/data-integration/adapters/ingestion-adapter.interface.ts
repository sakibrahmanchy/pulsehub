export type SourceType = 'facebook_pixel' | 'gtm' | 'shopify';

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
    extractEventId(event: RawEvent): string;
}

export function identityKey(...parts: unknown[]): string {
    if (parts.some(part => part === null || part === undefined || part === '')) {
        throw new Error(`Incomplete event identity: ${parts.join(':')}`)
    }
    return parts.join(':');
}