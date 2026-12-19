import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// stored in the "banner" collection , not the default plural "banners"
@Schema({ collection: 'banner', timestamps: true })
export class Banner {
    // the home page writes the headline letter by letter in four lines
    @Prop({ required: true, maxlength: 10 })
    line1: string;

    @Prop({ required: true, maxlength: 15 })
    line2: string;

    @Prop({ required: true, maxlength: 10 })
    line3: string;

    @Prop({ required: true, maxlength: 10 })
    line4: string;

    @Prop({ required: true })
    eyebrow: string;

    @Prop({ required: true })
    description: string;

    @Prop({ required: true })
    tagline: string;

    // the top and middle images are needed , the box image is optional
    @Prop({ required: true })
    topImage: string;

    @Prop({ required: true })
    topImageAlt: string;

    @Prop({ required: true })
    midImage: string;

    @Prop({ required: true })
    midImageAlt: string;

    // empty means the banner has no box image
    @Prop({ default: '' })
    boxImage: string;

    @Prop({ default: '' })
    boxImageAlt: string;
}

export const BannerSchema = SchemaFactory.createForClass(Banner);
