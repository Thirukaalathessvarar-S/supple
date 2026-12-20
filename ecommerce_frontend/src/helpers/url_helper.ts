export const API_BASE_URL = 'http://localhost:3000';
export const PRODUCT = 'product';
export const PRODUCT_ADMIN = 'product/admin';
export const AUTH = 'auth';
export const REVIEW = 'review';
export const USER = 'user';
export const USER_ME = 'user/me';
export const USER_ME_PASSWORD = 'user/me/password';
export const USER_ME_DELETE = 'user/me/delete';
export const CATEGORY = 'category';
export const CATEGORY_TRENDING = 'category/trending';
export const CART = 'cart';
export const ORDER = 'order';
export const ORDER_STATS_TODAY = 'order/stats/today';
export const ORDER_PROMO = 'order/promo';
export const PROMO = 'promo';
export const BANNER = 'banner';
export const SETTING = 'setting';
export const SALE = 'sale';
export const SHOWCASE = 'showcase';
export const ADDRESS = 'address';
export const WISHLIST = 'wishlist';
export const NOTIFICATION = 'notification';
export const SHOPPER_NOTIFICATION = 'shopper-notification';
export const SHOPPER_NOTIFICATION_ALERT = 'shopper-notification/alert';
export const TESTIMONIAL = 'testimonial';
export const SHIPPING_EXPERIENCE = 'shipping-experience';
export const RETURN_REQUEST = 'return-request';

// Cloudinary: images are uploaded straight from the browser with an unsigned preset
export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`;
export const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
export const CLOUDINARY_FOLDER = 'ecommerce/images';
export const CLOUDINARY_REVIEW_FOLDER = 'ecommerce/reviews';
// product cards ask for a 600px square cropped around the main subject , in the smallest format the browser takes
export const CLOUDINARY_CARD_CROP = 'c_fill,g_auto,ar_1:1,w_600,f_auto,q_auto';
// popular picks ask for a 900px wide 16:10 crop around the main subject
// review photos are mostly taken on phones , so their thumbnails ask for a 3:4 portrait crop
export const CLOUDINARY_REVIEW_CROP = 'c_fill,g_auto,ar_3:4,w_300,f_auto,q_auto';
export const CLOUDINARY_COVER_CROP = 'c_fill,g_auto,ar_16:10,w_900,f_auto,q_auto';

// social share pages , the product link and text are added after them
export const SHARE_WHATSAPP = 'https://wa.me/?text=';
export const SHARE_FACEBOOK = 'https://www.facebook.com/sharer/sharer.php?u=';
export const SHARE_X = 'https://twitter.com/intent/tweet?url=';
export const SHARE_TELEGRAM = 'https://t.me/share/url?url=';
export const SHARE_LINKEDIN = 'https://www.linkedin.com/sharing/share-offsite/?url=';
export const ORDER_DELIVERY_ESTIMATE = 'order/delivery-estimate';
export const PINCODE = 'pincode';
