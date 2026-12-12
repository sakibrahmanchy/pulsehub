import {Injectable} from "@nestjs/common";
import {IngestionAdapter} from "@/modules/data-integration/adapters/ingestion-adapter.interface";
import {FacebookPixelAdapterService} from "@/modules/data-integration/adapters/facebook-pixel.adapter.service";
import {GTMAdapterService} from "@/modules/data-integration/adapters/gtm.adapter.service";
import {ShopifyAdapterService} from "@/modules/data-integration/adapters/shopify.adapter.service";

@Injectable()
export class IngestionAdapterFactory {
    readonly adapters: Record<string, IngestionAdapter>;

    constructor(
        facebook: FacebookPixelAdapterService,
        gtm: GTMAdapterService,
        shopify: ShopifyAdapterService
    ) {
        this.adapters = { facebook_pixel: facebook, gtm, shopify }
    }

    getAdpater(sourceType: string): IngestionAdapter {
        const adapter = this.adapters[sourceType];
        if (!adapter) throw new Error('Unsupported source type');
        return adapter;
    }
}