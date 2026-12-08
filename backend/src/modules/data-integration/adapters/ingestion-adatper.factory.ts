import {  BadRequestException, Injectable } from '@nestjs/common';
import { IngestionAdapter } from './ingestion-adapter.interface';
import { GTMAdapterService } from './gtm.adapter.service';
import { FacebookPixelAdapterService } from './facebook-pixel.adapter.service';
import { ShopifyAdapterService } from './shopify.adapter.service';

@Injectable()
export class IngestionAdapterFactory {
    private readonly adapters: Record<string, IngestionAdapter>;

    constructor(gtm: GTMAdapterService, fb: FacebookPixelAdapterService, shopify: ShopifyAdapterService) {
        this.adapters = { gtm, facebook_pixel: fb, shopify }
    }

    getAdapter(sourceType: string): IngestionAdapter {
        const adapter =  this.adapters[sourceType];
        if (!adapter) throw new BadRequestException("Unsupported source type");
        return adapter;
    }
}