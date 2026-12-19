import { Schema, Prop , SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Types } from "mongoose";

@Schema({timestamps:true})
export class RefreshToken{
    @Prop({required:true})
    tokenHash:string;

    @Prop({required:true})
    expiresAt:Date;

    @Prop({ type: Date, default: null })
    revokedAt:Date | null;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
    user: Types.ObjectId;
}

export const RefreshTokenSchema = SchemaFactory.createForClass(RefreshToken);

// MongoDB deletes the token document automatically once expiresAt has passed
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
