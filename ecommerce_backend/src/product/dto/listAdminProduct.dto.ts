import * as yup from 'yup';

// ?page= &limit= &search= &category= &stock= on GET /product/admin , every one is optional
export const listAdminProductSchema = yup.object({
    page: yup.number().typeError('page must be a number').integer('page must be a whole number').min(1, 'page must be at least 1').default(1),
    limit: yup.number().typeError('limit must be a number').integer('limit must be a whole number').min(1, 'limit must be at least 1').max(50, 'limit must be at most 50').default(8),
    // any text , it is escaped before it goes into the $regex
    search: yup.string().trim().max(50, 'search must be at most 50 characters').default(''),
    // empty means every category
    category: yup.string().trim().matches(/^[0-9a-fA-F]{24}$/, { message: 'category must be a valid id', excludeEmptyString: true }).default(''),
    // the admin badges : out is 0 , low is 1 to 9 , in is 10 and up , empty means any
    stock: yup.string().trim().oneOf(['', 'in', 'low', 'out'], 'stock must be in , low or out').default(''),
}).noUnknown();

export class listAdminProductDto {
    page: number;
    limit: number;
    search: string;
    category: string;
    stock: string;
}
