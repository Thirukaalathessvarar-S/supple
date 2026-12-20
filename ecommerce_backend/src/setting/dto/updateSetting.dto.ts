import * as yup from 'yup';

const settingFields = ['freeDeliveryFrom', 'codLimit', 'deliveryFee', 'contactPhone', 'contactEmail', 'contactAddress'];

export const updateSettingSchema = yup.object({
    freeDeliveryFrom: yup.number().typeError('freeDeliveryFrom must be a number').min(0, 'freeDeliveryFrom can not be negative').max(1000000, 'freeDeliveryFrom is too high'),
    codLimit: yup.number().typeError('codLimit must be a number').min(0, 'codLimit can not be negative').max(1000000, 'codLimit is too high'),
    deliveryFee: yup.number().typeError('deliveryFee must be a number').min(0, 'deliveryFee can not be negative').max(10000, 'deliveryFee is too high'),
    // an empty value hides that contact line
    contactPhone: yup.string().trim().matches(/^(\+?[0-9 -]{8,16})?$/, 'contactPhone must be a phone number'),
    contactEmail: yup.string().trim().lowercase().email('contactEmail must be an email').max(80),
    contactAddress: yup.string().trim().max(160, 'contactAddress is too long'),
}).noUnknown().test('one-setting', `send one of ${settingFields.join(' , ')}`, (body: any) => settingFields.some((field) => body?.[field] !== undefined));

// each settings card saves its own values , so all are optional
export class updateSettingDto {
    freeDeliveryFrom?: number;
    codLimit?: number;
    deliveryFee?: number;
    contactPhone?: string;
    contactEmail?: string;
    contactAddress?: string;
}
