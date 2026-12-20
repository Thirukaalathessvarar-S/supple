import { Schema } from "@nestjs/mongoose";
import { Prop , SchemaFactory, raw} from "@nestjs/mongoose";
import mongoose from "mongoose";

@Schema({timestamps:true,toJSON:{virtuals:true}})
export class Product{
    // points to the category by its id , so a renamed category keeps its products
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true })
    category:mongoose.Types.ObjectId;

    @Prop({ trim: true, minlength: 2, maxlength: 120 })
    title:string;

    // the readable address , /product/velvet-rose-matte-liquid-lipstick , it stays when the title changes so shared links keep working
    @Prop({ unique: true, sparse: true })
    slug:string;

    @Prop({ min: 0, max: 5 })
    rating:number; 

    @Prop({ min: 0.001, max: 1000 })
    weight:number; // in kg

    @Prop({ required: true, min: 0.01, max: 1000000 })
    price:number;

    @Prop({ min: 0, max: 90 })
    discount:number;

    @Prop({ trim: true, minlength: 10, maxlength: 2000 })
    description:string;

    @Prop()
    tags:string[];

    // 1 or more on create is checked in the dto , 0 means sold out
    @Prop({ required: true, min: 0, max: 100000 })
    stock:number;

    @Prop()
    brand:string;

    // made by the server on create , e.g. FRA-CHA-COCO-001 , and never changed
    @Prop({unique:true , required:true , trim:true , uppercase:true})
    sku:string;

    @Prop(raw({width:String, height:String, depth:String}))
    dimensions:{width:string, height:string , depth:string}

    @Prop()
    returnPolicy:string;

    @Prop()
    images:string[];

    @Prop()
    warrantyInformation:string;

    @Prop()
    shippingInformation:string;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

// keeps a paged category list fast , it is sorted newest first
ProductSchema.index({ category: 1, createdAt: -1 });
