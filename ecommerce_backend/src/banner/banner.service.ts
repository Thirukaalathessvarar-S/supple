import { BadRequestException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Banner } from './schema/banner.schema.js';
import { Product } from '../product/schema/product.schema.js';
import { linkPrice } from '../common/utils/linkPrice.js';
import { createBannerDto } from './dto/createBanner.dto.js';
import { updateBannerDto } from './dto/updateBanner.dto.js';

@Injectable()
export class BannerService {
    constructor(
        @InjectModel(Banner.name) private bannerModel:any,
        @InjectModel(Product.name) private productModel:any,
    ){}

    async getBanner(){
        const banners = await this.bannerModel.find().sort({ createdAt: -1 }).lean();
        // a banner that opens one product shows its price and offer on the slide
        const withPrices = await Promise.all(banners.map(async (banner: any) => ({ ...banner, price: await linkPrice(this.productModel, banner.link) })));
        return{
            success:true,
            statusCode:HttpStatus.OK,
            data:withPrices
        }
    }

    async postBanner(dto:createBannerDto){
        try{
            const banner = await this.bannerModel.create(dto);
            return{
                success:true,
                statusCode:HttpStatus.CREATED,
                data:banner,
                message:'created successfully'
            }
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            throw err;
        }
    }

    async updateBanner(id:string, dto:updateBannerDto){
        // an old banner saved again drops the fields of the old layout , strict off lets $unset reach them
        const oldFields = { h1: 1, textTheme: 1, image: 1, imageAlt: 1, bgColor: 1, bgImage: 1 };

        let banner;
        try{
            banner = await this.bannerModel.findByIdAndUpdate(id, { $set: dto, $unset: oldFields }, {returnDocument:'after', runValidators:true, strict:false});
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            throw err;
        }
        if(!banner){
            throw new NotFoundException('banner not found');
        }
        return{
            success:true,
            statusCode:HttpStatus.OK,
            data:banner,
            message:'updated successfully'
        }
    }

    async deleteBanner(id:string){
        const banner = await this.bannerModel.findByIdAndDelete(id);
        if(!banner){
            throw new NotFoundException('banner not found');
        }
        return{
            success:true,
            statusCode:HttpStatus.OK,
            data:banner,
            message:'deleted successfully'
        }
    }
}
