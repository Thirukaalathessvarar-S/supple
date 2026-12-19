import { Schema, Prop , SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Types } from "mongoose";

// one row per reset link that was emailed , the link itself is never saved , only its hash
@Schema({timestamps:true})
export class PasswordResetToken{
    @Prop({required:true})
    tokenHash:string;

    @Prop({required:true})
    expiresAt:Date;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
    user: Types.ObjectId;
}

export const PasswordResetTokenSchema = SchemaFactory.createForClass(PasswordResetToken);

// the link is found by its hash
PasswordResetTokenSchema.index({ tokenHash: 1 }, { unique: true });

// MongoDB deletes the row automatically once expiresAt has passed
PasswordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
