import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Product } from '../../product/schema/product.schema.js';
import { indianStates } from '../../common/utils/indianStates.js';
import { deliveryOptionValues } from '../../common/utils/deliveryOptions.js';
import { cancelReasons } from '../../common/utils/cancelReasons.js';

// title , image and price are copied at order time , so an old order keeps what was paid
@Schema({ _id: false })
export class OrderItem {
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

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

// a copy of where the order goes , editing a saved address later never changes a placed order
@Schema({ _id: false })
export class OrderAddress {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    phone: string;

    // house or flat number , building , street and area
    @Prop({ required: true })
    address: string;

    @Prop({ default: '' })
    landmark: string;

    @Prop({ required: true })
    city: string;

    // orders placed before states were asked have none
    @Prop({ enum: indianStates, required: true })
    state: string;

    @Prop({ required: true })
    pincode: string;
}

export const OrderAddressSchema = SchemaFactory.createForClass(OrderAddress);

@Schema({ timestamps: true })
export class Order {
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
    user: mongoose.Types.ObjectId;

    @Prop({ type: [OrderItemSchema], required: true })
    items: OrderItem[];

    @Prop({ type: OrderAddressSchema, required: true })
    address: OrderAddress;

    // orders placed before delivery options read as free delivery with no fee
    @Prop({ enum: deliveryOptionValues, default: 'standard' })
    deliveryOption: string;

    @Prop({ min: 0, default: 0 })
    deliveryFee: number;

    // card and upi are paid when the order is placed , cod is paid on delivery
    @Prop({ enum: ['card', 'upi', 'cod'], required: true })
    paymentMethod: string;

    // the items only , after their discount
    @Prop()
    subtotal: number;

    // the promo code used , empty means none
    @Prop({ default: '' })
    promoCode: string;

    // what the code took off the subtotal
    @Prop({ min: 0, default: 0 })
    discount: number;

    // subtotal - discount + deliveryFee
    @Prop({ required: true })
    total: number;

    @Prop()
    expectedDelivery: Date;

    // reward points spent on this order , each one takes rupeesPerPointSpent off the items
    @Prop({ min: 0, default: 0 })
    pointsUsed: number;

    // the rupees the points took off
    @Prop({ min: 0, default: 0 })
    pointsDiscount: number;

    // the batches the points came from , a cancelled order gives them back to the same ones
    @Prop({ type: [{ _id: false, batch: { type: mongoose.Schema.Types.ObjectId }, points: { type: Number } }], default: [] })
    pointsSources: { batch: any; points: number }[];

    // reward points this order earns , orders placed before points have none
    @Prop({ min: 0, default: 0 })
    pointsEarned: number;

    // set once the points are added to the user , so marking delivered twice can not pay them twice
    @Prop({ default: false })
    pointsCredited: boolean;

    @Prop({ enum: ['placed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'], default: 'placed' })
    status: string;

    // the short number shoppers and the store read , SUP-10001 and up , older orders get theirs when the server starts
    @Prop()
    orderNumber: number;

    // when the order was packed and when it went out with the delivery person , older orders have none
    @Prop()
    packedAt: Date;

    @Prop()
    outForDeliveryAt: Date;

    // when the order was marked delivered , the return window counts from here , orders delivered before this existed fall back to updatedAt
    @Prop()
    deliveredAt: Date;

    // when the order left , the shopper's timeline shows it , orders shipped before this existed have none
    @Prop()
    shippedAt: Date;

    // who cancelled , when and why , so a shopper who did not cancel is told what happened
    @Prop()
    cancelledAt: Date;

    @Prop({ enum: ['', 'shopper', 'store'], default: '' })
    cancelledBy: string;

    @Prop({ enum: ['', ...cancelReasons], default: '' })
    cancelReason: string;

    // filled by the admin when the order ships , both may stay empty
    @Prop({ default: '', maxlength: 40 })
    courier: string;

    @Prop({ default: '', maxlength: 40 })
    trackingNumber: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);

// keeps the bought together lookup fast as orders grow
OrderSchema.index({ 'items.product': 1 });

// keeps the today's revenue date range fast
OrderSchema.index({ createdAt: -1 });
// one order per short number , orders from before numbers have none
OrderSchema.index({ orderNumber: 1 }, { unique: true, sparse: true });
