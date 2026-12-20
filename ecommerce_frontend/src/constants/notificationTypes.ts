import type {NotificationTypeOptions} from '../interfaces/types.ts'

export const notificationTypes: NotificationTypeOptions = {
    order:{icon:'fa-receipt' , badge:'badge-discount' , label:'Order' , to:'/admin/orders?status=to_ship'},
    review:{icon:'fa-star' , badge:'badge-warning' , label:'Review' , to:'/admin/reviews'},
    return:{icon:'fa-rotate-left' , badge:'badge-danger' , label:'Return' , to:'/admin/returns'},
};
