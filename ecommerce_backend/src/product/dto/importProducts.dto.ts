import * as yup from 'yup';

// the most rows one file can add , and the longest file the server reads
export const maxImportRows = 200;
export const maxImportLength = 90000;

// dryRun checks every row and adds nothing , the admin sees the preview first
export const importProductsSchema = yup.object({
    csv: yup.string().required('choose a csv file').max(maxImportLength, 'the file is too long , split it into smaller files'),
    dryRun: yup.boolean().required()
}).noUnknown()

export class importProductsDto {
    csv: string;
    dryRun: boolean;
}

// the columns of the template , the first four are required on every row with description and images
export const importColumns = ['title', 'category', 'brand', 'price', 'discount', 'stock', 'description', 'images', 'tags', 'returnPolicy', 'warrantyInformation', 'shippingInformation'] as const;
export const requiredImportColumns = ['title', 'category', 'price', 'stock', 'description', 'images'];

// what the admin sees for one row of the file , row 2 is the first product under the header
export type ImportRowResult = {
    row: number;
    title: string;
    category: string;
    price?: number;
    discount?: number;
    stock?: number;
    image: string;
    errors: string[];
}
