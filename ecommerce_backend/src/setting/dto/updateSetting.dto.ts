import * as yup from 'yup';

export const updateSettingSchema = yup.object({
    freeDeliveryFrom: yup.number().typeError('freeDeliveryFrom must be a number').min(0, 'freeDeliveryFrom can not be negative').max(1000000, 'freeDeliveryFrom is too high'),
    codLimit: yup.number().typeError('codLimit must be a number').min(0, 'codLimit can not be negative').max(1000000, 'codLimit is too high'),
}).noUnknown().test('one-setting', 'send freeDeliveryFrom or codLimit', (body: any) => body?.freeDeliveryFrom !== undefined || body?.codLimit !== undefined);

// each settings card saves its own value , so both are optional
export class updateSettingDto {
    freeDeliveryFrom?: number;
    codLimit?: number;
}
