import { Injectable, BadRequestException } from '@nestjs/common'
import {IngestionAdapter} from "./ingestion-adapter.interface";
import {FacebookPixelAdapterService} from "./facebook-pixel.adapter.service";
import {GTMAdapterService} from "./gtm.adapter.service";
import {ShopifyAdapterService} from "./shopify.adapter.service";

@Injectable()
export class IngestionAdapterFactory {
    private readonly adapters: Record<string, IngestionAdapter>;

    constructor(facebook: FacebookPixelAdapterService, gtm: GTMAdapterService, shopify: ShopifyAdapterService) {
        this.adapters = {
            facebook_pixel: facebook,
            gtm,
            shopify,
        }
    }

    getAdapter(sourceType: string): IngestionAdapter {
        const adapter = this.adapters[sourceType];
        if (!adapter) throw new BadRequestException('Unsupported data source type');
        return adapter;
    }

}
