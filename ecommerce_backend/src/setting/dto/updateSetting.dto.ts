import * as yup from 'yup';

export const updateSettingSchema = yup.object({
    freeDeliveryFrom: yup.number().typeError('freeDeliveryFrom must be a number').min(0, 'freeDeliveryFrom can not be negative').max(1000000, 'freeDeliveryFrom is too high').required(),
}).noUnknown();

export class updateSettingDto {
    freeDeliveryFrom: number;
}
