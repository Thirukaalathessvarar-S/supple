import { get, post, put, patch, del, upload } from './api_client';
import * as url from './url_helper';
import type { LoginBody, RegisterBody, ForgotPasswordBody, ForgotPasswordResponse, SettingBody, SettingResponse, SaleBody, SaleResponse, ShowcaseBody, ShowcaseResponse, ResetPasswordBody, LogoutBody, ProductBody, ImportProductsBody, ImportProductsResponse, CategoryBody, PromoBody, PromoCheckBody, BannerBody, ReviewBody, ReviewStatusBody, ReviewsStatusBody, ShippingExperienceBody, ReturnRequestBody, ReturnStatusBody, TestimonialBody, CartItemBody, CartQuantityBody, OrderBody, OrderStatusBody, SavedAddressBody, AddressResponse, PagedProducts, AdminProductPage,TodayStatsResponse, WishlistResponse, MyNameBody, MyNameResponse, MyPasswordBody, MyPasswordResponse, DeleteMeBody, DeleteMeResponse, NotificationListResponse, UnreadCountResponse, ReadAllResponse, AuthResponse, ShopperNotificationListResponse, StockAlertResponse, PointsResponse } from '../interfaces/types';

// Product
export const getProductsByCategory = (category: string) => get(`/${url.PRODUCT}/category/${encodeURIComponent(category)}`);
export const searchProducts = (search: string) => get(`/${url.PRODUCT}/search`, { params: { search } });
export const getProductsByCategoryPage = (category: string, skip: number, limit: number) => get(`/${url.PRODUCT}/category/${encodeURIComponent(category)}`, { params: { skip, limit } }).then((body: any): PagedProducts => body);
export const searchProductsPage = (search: string, skip: number, limit: number) => get(`/${url.PRODUCT}/search`, { params: { search, skip, limit } }).then((body: any): PagedProducts => body);
export const getProductDetails = (id: string) => get(`/${url.PRODUCT}/${id}`);
export const getProductBySlug = (slug: string) => get(`/${url.PRODUCT}/slug/${encodeURIComponent(slug)}`);
export const getBoughtTogether = (id: string) => get(`/${url.PRODUCT}/${id}/bought-together`);
export const getRelatedFor = (ids: string[]) => get(`/${url.PRODUCT}/related`, { params: { ids: ids.join(','), limit: 4 } });
export const getAdminProducts = () => get(`/${url.PRODUCT}/select`, { params: { select: '_id,title,slug,category,price,discount,stock,rating,weight,brand,sku,description,tags,dimensions,returnPolicy,warrantyInformation,shippingInformation,images,createdAt,updatedAt' } });
export const getAdminProductPage = (page: number, limit: number, search: string, category: string, stock: string, token: string) => get(`/${url.PRODUCT_ADMIN}`, { params: { page, limit, search, category, stock }, headers: { Authorization: `Bearer ${token}` } }).then((body: any): AdminProductPage => body);
export const postProduct =(data: ProductBody, token: string) => post(`/${url.PRODUCT}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const importProducts = (data: ImportProductsBody, token: string) => post(`/${url.PRODUCT}/import`, data, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): ImportProductsResponse => body);
export const updateProduct = (id: string, data: ProductBody, token: string) => put(`/${url.PRODUCT}/${id}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const deleteProduct = (id: string, token: string) => del(`/${url.PRODUCT}/${id}`, { headers: { Authorization: `Bearer ${token}` } });

// Category
export const getCategories = () => get(`/${url.CATEGORY}`);
export const getTrendingCategories = () => get(`/${url.CATEGORY_TRENDING}`);
export const postCategory = (data: CategoryBody, token: string) => post(`/${url.CATEGORY}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const putCategory = (id: string, data: CategoryBody, token: string) => put(`/${url.CATEGORY}/${id}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const deleteCategory = (id: string, token: string) => del(`/${url.CATEGORY}/${id}`, { headers: { Authorization: `Bearer ${token}` } });

// Promo
export const getCustomers = (token: string) => get(`/${url.USER}/customers`, { headers: { Authorization: `Bearer ${token}` } });
export const getPromos = (token: string) => get(`/${url.PROMO}`, { headers: { Authorization: `Bearer ${token}` } });
export const postPromo = (data: PromoBody, token: string) => post(`/${url.PROMO}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const putPromo = (id: string, data: PromoBody, token: string) => put(`/${url.PROMO}/${id}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const deletePromo = (id: string, token: string) => del(`/${url.PROMO}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
export const postPromoCheck = (data: PromoCheckBody, token: string) => post(`/${url.ORDER_PROMO}`, data, { headers: { Authorization: `Bearer ${token}` } });

// Banner
export const getBanners = () => get(`/${url.BANNER}`);
// Setting
export const getSetting = () => get(`/${url.SETTING}`).then((body: any): SettingResponse => body);
export const putSetting = (data: SettingBody, token: string) => put(`/${url.SETTING}`, data, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): SettingResponse => body);
// Sale
export const getSale = () => get(`/${url.SALE}`).then((body: any): SaleResponse => body);
export const putSale = (data: SaleBody, token: string) => put(`/${url.SALE}`, data, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): SaleResponse => body);
// Showcase
export const getShowcase = () => get(`/${url.SHOWCASE}`).then((body: any): ShowcaseResponse => body);
export const putShowcase = (data: ShowcaseBody, token: string) => put(`/${url.SHOWCASE}`, data, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): ShowcaseResponse => body);

export const postBanner = (data: BannerBody, token: string) => post(`/${url.BANNER}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const putBanner = (id: string, data: BannerBody, token: string) => put(`/${url.BANNER}/${id}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const deleteBanner = (id: string, token: string) => del(`/${url.BANNER}/${id}`, { headers: { Authorization: `Bearer ${token}` } });

// Review
export const getLatestReviews = () => get(`/${url.REVIEW}/latest`);
export const getReviews = (token: string) => get(`/${url.REVIEW}`, { headers: { Authorization: `Bearer ${token}` } });
export const postReview = (data: ReviewBody, token: string) => post(`/${url.REVIEW}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const putReviewStatus = (id: string, data: ReviewStatusBody, token: string) => put(`/${url.REVIEW}/${id}/status`, data, { headers: { Authorization: `Bearer ${token}` } });
export const putReviewsStatus = (data: ReviewsStatusBody, token: string) => put(`/${url.REVIEW}/status`, data, { headers: { Authorization: `Bearer ${token}` } });

// Cart
export const getCart = (token: string) => get(`/${url.CART}`, { headers: { Authorization: `Bearer ${token}` } });
export const postCartItem = (data: CartItemBody, token: string) => post(`/${url.CART}/items`, data, { headers: { Authorization: `Bearer ${token}` } });
export const putCartItem = (productId: string, data: CartQuantityBody, token: string) => put(`/${url.CART}/items/${productId}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const deleteCartItem = (productId: string, token: string) => del(`/${url.CART}/items/${productId}`, { headers: { Authorization: `Bearer ${token}` } });

// Order
export const getOrders = (token: string) => get(`/${url.ORDER}`, { headers: { Authorization: `Bearer ${token}` } });
export const getPoints = (token: string) => get(`/${url.ORDER}/points`, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): PointsResponse => body);
export const getAllOrders = (token: string) => get(`/${url.ORDER}/all`, { headers: { Authorization: `Bearer ${token}` } });
export const postOrder = (data: OrderBody, token: string) => post(`/${url.ORDER}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const putOrderStatus = (id: string, data: OrderStatusBody, token: string) => put(`/${url.ORDER}/${id}/status`, data, { headers: { Authorization: `Bearer ${token}` } });
export const putOrderCancel = (id: string, token: string) => put(`/${url.ORDER}/${id}/cancel`, {}, { headers: { Authorization: `Bearer ${token}` } });
export const getTodayStats = (token: string) => get(`/${url.ORDER_STATS_TODAY}`, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): TodayStatsResponse => body);

// Address (the writes resolve to the body , so the page can show its message)
export const getAddresses = (token: string) => get(`/${url.ADDRESS}`, { headers: { Authorization: `Bearer ${token}` } });
export const postAddress = (data: SavedAddressBody, token: string) => post(`/${url.ADDRESS}`, data, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): AddressResponse => body);
export const putAddress = (id: string, data: SavedAddressBody, token: string) => put(`/${url.ADDRESS}/${id}`, data, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): AddressResponse => body);
export const putDefaultAddress = (id: string, token: string) => put(`/${url.ADDRESS}/${id}/default`, {}, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): AddressResponse => body);
export const deleteAddress = (id: string, token: string) => del(`/${url.ADDRESS}/${id}`, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): AddressResponse => body);

// User
export const getUsers = (token: string) => get(`/${url.USER}`, { headers: { Authorization: `Bearer ${token}` } });
export const putMyName = (data: MyNameBody, token: string) => put(`/${url.USER_ME}`, data, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): MyNameResponse => body);
export const putMyPassword = (data: MyPasswordBody, token: string) => put(`/${url.USER_ME_PASSWORD}`, data, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): MyPasswordResponse => body);
export const postDeleteMe = (data: DeleteMeBody, token: string) => post(`/${url.USER_ME_DELETE}`, data, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): DeleteMeResponse => body);

// Auth
export const postLogin = (data: LoginBody) => post(`/${url.AUTH}/login`, data).then((body: any): AuthResponse => body);
export const postRegister = (data: RegisterBody) => post(`/${url.AUTH}/register`, data).then((body: any): AuthResponse => body);
export const postForgotPassword = (data: ForgotPasswordBody) => post(`/${url.AUTH}/forgot-password`, data).then((body: any): ForgotPasswordResponse => body);
export const postResetPassword = (data: ResetPasswordBody) => post(`/${url.AUTH}/reset-password`, data).then((body: any): ForgotPasswordResponse => body);
export const postLogout = (data: LogoutBody) => post(`/${url.AUTH}/logout`, data);
export const postAdminForgotPassword = (data: ForgotPasswordBody) => post(`/${url.AUTH}/admin/forgot-password`, data).then((body: any): ForgotPasswordResponse => body);
export const postAdminLogin = (data: LoginBody) => post(`/${url.AUTH}/admin/login`, data).then((body: any): AuthResponse => body);

// Upload (Cloudinary , resolves to the image url that the backend stores)
export const uploadImage = (file: File, folder: string = url.CLOUDINARY_FOLDER): Promise<string> => {
  const data = new FormData();
  data.append('file', file);
  data.append('upload_preset', url.CLOUDINARY_UPLOAD_PRESET);
  data.append('folder', folder);
  return upload(data).then((body: any) => body.secure_url);
};

// Wishlist
export const getWishlist = (token: string) => get(`/${url.WISHLIST}`, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): WishlistResponse => body);
export const postWishlistItem = (productId: string, token: string) => post(`/${url.WISHLIST}`, { productId }, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): WishlistResponse => body);
export const deleteWishlistItem = (productId: string, token: string) => del(`/${url.WISHLIST}/${productId}`, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): WishlistResponse => body);

// Notification (admin only)
export const getNotifications = (skip: number, limit: number, token: string) => get(`/${url.NOTIFICATION}`, { params: { skip, limit }, headers: { Authorization: `Bearer ${token}` } }).then((body: any): NotificationListResponse => body);
export const getUnreadCount = (token: string) => get(`/${url.NOTIFICATION}/unread-count`, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): UnreadCountResponse => body);
export const patchReadAll = (token: string) => patch(`/${url.NOTIFICATION}/read-all`, {}, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): ReadAllResponse => body);
export const openNotificationStream = (token: string) => new EventSource(`${url.API_BASE_URL}/${url.NOTIFICATION}/stream?token=${encodeURIComponent(token)}`);

// Shopper notification (the signed in shopper's own)
// EventSource can not send an Authorization header , so the token goes in the url
export const openShopperNotificationStream = (token: string) => new EventSource(`${url.API_BASE_URL}/${url.SHOPPER_NOTIFICATION}/stream?token=${encodeURIComponent(token)}`);
export const getShopperNotifications = (skip: number, limit: number, token: string) => get(`/${url.SHOPPER_NOTIFICATION}`, { params: { skip, limit }, headers: { Authorization: `Bearer ${token}` } }).then((body: any): ShopperNotificationListResponse => body);
export const getShopperUnreadCount = (token: string) => get(`/${url.SHOPPER_NOTIFICATION}/unread-count`, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): UnreadCountResponse => body);
// Stock alert ("notify me" on an out of stock product , apart from the wishlist)
export const getStockAlerts = (token: string) => get(`/${url.SHOPPER_NOTIFICATION_ALERT}`, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): StockAlertResponse => body);
export const postStockAlert = (productId: string, token: string) => post(`/${url.SHOPPER_NOTIFICATION_ALERT}`, { productId }, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): StockAlertResponse => body);
export const deleteStockAlert = (productId: string, token: string) => del(`/${url.SHOPPER_NOTIFICATION_ALERT}/${productId}`, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): StockAlertResponse => body);
export const deleteShopperNotifications = (token: string) => del(`/${url.SHOPPER_NOTIFICATION}`, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): ReadAllResponse => body);
export const patchShopperReadAll = (token: string) => patch(`/${url.SHOPPER_NOTIFICATION}/read-all`, {}, { headers: { Authorization: `Bearer ${token}` } }).then((body: any): ReadAllResponse => body);


// testimonial
export const getLatestTestimonial = () => get(`${url.TESTIMONIAL}/latest`);
export const getTestimonials = (token: string) => get(`/${url.TESTIMONIAL}`, { headers: { Authorization: `Bearer ${token}` } });
export const getTestimonialEligibility = (token: string) => get(`/${url.TESTIMONIAL}/eligibility`, { headers: { Authorization: `Bearer ${token}` } });
export const putTestimonialPromptOff = (token: string) => put(`/${url.TESTIMONIAL}/prompt-off`, {}, { headers: { Authorization: `Bearer ${token}` } });
export const postTestimonial = (data: TestimonialBody, token: string) => post(`/${url.TESTIMONIAL}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const putTestimonialStatus = (id: string, data: ReviewStatusBody, token: string) => put(`/${url.TESTIMONIAL}/${id}/status`, data, { headers: { Authorization: `Bearer ${token}` } });

// shipping experience
export const getShippingExperiences = (token: string) => get(`/${url.SHIPPING_EXPERIENCE}`, { headers: { Authorization: `Bearer ${token}` } });
export const postShippingExperience = (data: ShippingExperienceBody, token: string) => post(`/${url.SHIPPING_EXPERIENCE}`, data, { headers: { Authorization: `Bearer ${token}` } });

export const getMyReturns = (token: string) => get(`/${url.RETURN_REQUEST}`, { headers: { Authorization: `Bearer ${token}` } });
export const getReturnEligibility = (orderId: string, token: string) => get(`/${url.RETURN_REQUEST}/eligibility/${orderId}`, { headers: { Authorization: `Bearer ${token}` } });
export const postReturnRequest = (data: ReturnRequestBody, token: string) => post(`/${url.RETURN_REQUEST}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const putReturnCancel = (id: string, token: string) => put(`/${url.RETURN_REQUEST}/${id}/cancel`, {}, { headers: { Authorization: `Bearer ${token}` } });
export const getAdminReturns = (token: string) => get(`/${url.RETURN_REQUEST}/admin`, { headers: { Authorization: `Bearer ${token}` } });
export const putReturnStatus = (id: string, data: ReturnStatusBody, token: string) => put(`/${url.RETURN_REQUEST}/${id}/status`, data, { headers: { Authorization: `Bearer ${token}` } });
// Delivery estimate , no login
export const getDeliveryEstimate = (pincode: string) => get(`/${url.ORDER_DELIVERY_ESTIMATE}`, { params: { pincode } });
// Pin code lookup , no login , the signal lets a newer pin code cancel the older request
export const getPincode = (pincode: string, signal?: AbortSignal) => get(`/${url.PINCODE}/${pincode}`, { signal });
