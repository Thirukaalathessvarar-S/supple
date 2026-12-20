import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// one record for the home page showcase , found by its key
// tile 1 is the wide top tile , 2 and 3 the small tiles under it , 4 the big tile with the button
@Schema({ collection: 'showcase', timestamps: true })
export class Showcase {
    @Prop({ required: true, unique: true, default: 'shop' })
    key: string;

    @Prop({ required: true })
    image1: string;

    @Prop({ required: true })
    imageAlt1: string;

    @Prop({ required: true })
    title1: string;

    @Prop({ required: true })
    description1: string;

    @Prop({ required: true })
    image2: string;

    @Prop({ required: true })
    imageAlt2: string;

    @Prop({ required: true })
    title2: string;

    @Prop({ required: true })
    description2: string;

    @Prop({ required: true })
    image3: string;

    @Prop({ required: true })
    imageAlt3: string;

    @Prop({ required: true })
    title3: string;

    @Prop({ required: true })
    description3: string;

    @Prop({ required: true })
    image4: string;

    @Prop({ required: true })
    imageAlt4: string;

    @Prop({ required: true })
    title4: string;

    @Prop({ required: true })
    description4: string;

    // the button of tile 4 opens this page of the shop , like /special/laptops
    @Prop({ required: true })
    link: string;

    // the page each small tile opens , saved before these existed means the product list
    @Prop({ default: '/#product-listing' })
    link1: string;

    @Prop({ default: '/#product-listing' })
    link2: string;

    @Prop({ default: '/#product-listing' })
    link3: string;
}

export const ShowcaseSchema = SchemaFactory.createForClass(Showcase);
