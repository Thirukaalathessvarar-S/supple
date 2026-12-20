import * as yup from 'yup';

export const selectableProductFields = [
    '_id',
    'category',
    'title',
    'slug',
    'rating',
    'weight',
    'price',
    'discount',
    'description',
    'tags',
    'stock',
    'brand',
    'sku',
    'dimensions',
    'returnPolicy',
    'images',
    'warrantyInformation',
    'shippingInformation',
    'createdAt',
    'updatedAt',
];

export const selectSchema = yup
    .string()
    .trim()
    .required()
    .max(300)
    .matches(/^[a-zA-Z_]+( *, *[a-zA-Z_]+)*$/, 'Select must be comma separated field names, e.g. title,price')
    .test('allowed-fields', 'Select contains unknown fields', (value) =>
        !!value && value.split(',').every((field) => selectableProductFields.includes(field.trim())),
    );
