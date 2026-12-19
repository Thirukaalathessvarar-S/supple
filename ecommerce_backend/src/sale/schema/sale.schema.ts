import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// one record for the home page sale section , found by its key
@Schema({ collection: 'sale', timestamps: true })
export class Sale {
    @Prop({ required: true, unique: true, default: 'shop' })
    key: string;

    @Prop({ required: true })
    leftImage: string;

    @Prop({ required: true })
    leftImageAlt: string;

    @Prop({ required: true })
    rightImage: string;

    @Prop({ required: true })
    rightImageAlt: string;

    @Prop({ required: true })
    heading: string;

    @Prop({ required: true })
    description: string;

    // a page of the shop , like /special/smartphones
    @Prop({ required: true })
    link: string;

    // empty means no background image , the colour shows instead
    @Prop({ default: '' })
    bgImage: string;

    @Prop({ required: true, default: '#000000' })
    bgColor: string;
}

export const SaleSchema = SchemaFactory.createForClass(Sale);
