import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// products link to a category by its id : product.category === category._id
@Schema({ timestamps: true })
export class Category {
    @Prop({ required: true, trim: true })
    name: string;

    @Prop({ required: true })
    image: string;

    // wide picture for the home page popular picks , empty means not set
    @Prop({ default: '' })
    coverImage: string;

    @Prop({ trim: true, maxlength: 300, default: '' })
    description: string;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

// one name per category whatever its case , "Beauty" and "beauty" are the same category
export const categoryNameCollation = { locale: 'en', strength: 2 };
CategorySchema.index({ name: 1 }, { unique: true, collation: categoryNameCollation });
