export type SourceType = 'gtm' | 'facebook_pixel' | 'shopify';

export interface AdapterParams {
    userId: string;
    config?: any;
}

export interface IngestionAdapter{
    readonly sourceType: SourceType;
    testConnection(params: AdapterParams): Promise<{ success: boolean; message: string }>;
    fetchEvents(params: AdapterParams): Promise<any[]>;
    extractEventId(event: Record<string, any>): string;
}