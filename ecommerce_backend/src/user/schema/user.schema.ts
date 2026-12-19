import { Schema } from "@nestjs/mongoose";
import { Prop } from "@nestjs/mongoose";
import { SchemaFactory } from "@nestjs/mongoose";

@Schema({ timestamps: true })
export class User {

  @Prop({ required: true })
  name: string;

  @Prop({required: true, unique: true,lowercase: true,trim: true})
  email: string;

  @Prop({ required: true, select: false })
  password: string;

  @Prop({ default: 'user' })
  role: string;

  // true when the shopper chose don't ask me again in the testimonial window , it is never turned back
  @Prop({ default: false })
  testimonialPromptOff: boolean;

}

export const UserSchema = SchemaFactory.createForClass(User);