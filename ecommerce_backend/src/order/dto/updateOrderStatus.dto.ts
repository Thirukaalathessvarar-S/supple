import * as yup from 'yup';

export const updateOrderStatusSchema = yup.object({
    status: yup.string().oneOf(['placed', 'shipped', 'delivered', 'cancelled']).required(),
}).noUnknown();

export class updateOrderStatusDto {
    status: 'placed' | 'shipped' | 'delivered' | 'cancelled';
}
