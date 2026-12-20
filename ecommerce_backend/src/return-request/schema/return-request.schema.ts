import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Product } from '../../product/schema/product.schema.js';
import { returnReasons } from '../../common/utils/returnPolicy.js';

// title , image and price are copied from the order , so the request reads right even if the product changes later
@Schema({ _id: false })
export class ReturnItem {
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: Product.name, required: true })
    product: mongoose.Types.ObjectId;

    @Prop({ required: true })
    title: string;

    @Prop()
    image: string;

    @Prop({ required: true })
    price: number;

    @Prop({ required: true, min: 1 })
    quantity: number;
}

export const ReturnItemSchema = SchemaFactory.createForClass(ReturnItem);

// a return sits beside the order , the order itself is never changed
@Schema({ collection: 'returnRequests', timestamps: true })
export class ReturnRequest {
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
    user: mongoose.Types.ObjectId;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true })
    order: mongoose.Types.ObjectId;

    @Prop({ type: [ReturnItemSchema], required: true })
    items: ReturnItem[];

    @Prop({ enum: returnReasons, required: true })
    reason: string;

    @Prop({ default: '', maxlength: 300 })
    note: string;

    @Prop({ enum: ['requested', 'approved', 'rejected', 'received', 'refunded', 'cancelled'], default: 'requested' })
    status: string;

    // the admin's reason , always set on a rejection
    @Prop({ default: '', maxlength: 300 })
    adminNote: string;

    // set on approval when a courier picks the items up , yyyy-mm-dd , empty means the shopper sends them to the store's address
    @Prop({ default: '' })
    pickupDate: string;

    // every item and every unit of the order , decided by the server when the request is made
    @Prop({ default: false })
    fullOrder: boolean;

    // worked out by the server , never sent by the browser
    @Prop({ required: true, min: 0 })
    refundAmount: number;

    // chosen by the admin when the items arrive , damaged items are not put back
    @Prop({ default: false })
    restock: boolean;

    @Prop()
    refundedAt: Date;
}

export const ReturnRequestSchema = SchemaFactory.createForClass(ReturnRequest);

// the shopper's list and the quantity already in a return for an order
ReturnRequestSchema.index({ user: 1, createdAt: -1 });
ReturnRequestSchema.index({ order: 1, status: 1 });
// the admin list filters by status
ReturnRequestSchema.index({ status: 1, createdAt: -1 });
