import type {ReactNode} from 'react'

// a write a screen waits for , it closes a modal or resets a form on 'saved' and goes back to 'idle'
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed'

// the auth forms , kept out of auth and adminAuth because those two are saved to localStorage
export type AccountState = {
    loginStatus:SaveStatus;
    registerStatus:SaveStatus;
    adminLoginStatus:SaveStatus;
    usernameStatus:SaveStatus;
    passwordStatus:SaveStatus;
    forgotStatus:SaveStatus;             // the forgot password page shows 'check your email' on 'saved'
    resetStatus:SaveStatus;              // the reset password page goes to login on 'saved'
    passwordError:string;                // the new password is the same as the old one , shown under the box
    currentPasswordError:string;         // the current password is wrong , shown under its box
    deleteStatus:SaveStatus;
    deleteError:string;                  // a wrong password or an open order , shown in the delete window
    error:string;
}

export type Auth = {
    username:string;
    email:string;
    password:string;
    role?:string;
    accessToken?:string;
    refreshToken?:string;
    isAdmin?:boolean;
}

// one cart row from the backend , price and stock are the product's current values
export type Cart = {
    productId:string;
    category:string;
    title:string;
    image:string;
    quantity:number;
    price:number;
    stock:number;
}

export type CartState = {
    items:Cart[];
    loading:boolean;
    error:string;
    savingId:string;                     // the row being changed , '' when none
    isReordering:boolean;                // a past order is being put back in the cart
    pendingAdd:PendingAdd | null;        // tapped add to cart while signed out , added right after login
}

// what a signed out shopper wanted in the cart
export type PendingAdd = {
    productId:string;
    quantity:number;
}

export type CartItemBody = {
    productId:string;
    quantity:number;
}

export type CartQuantityBody = {
    quantity:number;
}

export type OrderStatus = 'placed' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled'

// title , image and price are copied when the order is placed
export type OrderItem = {
    product:string;
    title:string;
    image:string;
    price:number;
    quantity:number;
}

export type OrderAddress = {
    name:string;
    phone:string;
    address:string;                      // house or flat number , building , street and area
    landmark?:string;                    // orders placed before landmark and state have neither
    city:string;
    state?:string;
    pincode:string;
}

// an empty name makes the backend use the account name
export type OrderAddressBody = {
    name:string;
    phone:string;
    address:string;
    landmark:string;
    city:string;
    state:string;
    pincode:string;
}

export type AddressLabel = 'home' | 'work' | 'other'

// a delivery address the user keeps on the account , an order copies it so editing this never changes an old order
export type SavedAddress = {
    _id:string;
    label:AddressLabel;
    name?:string;                        // who receives it , addresses saved before this field have none
    phone:string;
    address:string;
    landmark:string;
    city:string;
    state:string;
    pincode:string;
    isDefault:boolean;
}

export type SavedAddressBody = {
    label:AddressLabel;
    name:string;
    phone:string;
    address:string;
    landmark:string;
    city:string;
    state:string;
    pincode:string;
}

export type AddressState = {
    items:SavedAddress[];
    loading:boolean;
    saving:boolean;                      // a form save is running
    savingId:string;                     // the row being changed , '' when none
    saveStatus:SaveStatus;               // the form reacts when it turns 'saved'
    saveError:string;
}

// every address route answers with the user's whole list
export type AddressResponse = {
    success:boolean;
    statusCode:number;
    data:SavedAddress[];
    message:string;
}

// what the address fields start with , the checkout values or a saved address
export type AddressDefaults = {
    name?:string;
    phone:string;
    address:string;
    landmark?:string;
    city:string;
    state:string;
    pincode:string;
}

export type SearchSelectProps = {
    options:string[];
    name:string;                        // the hidden input's name , read by FormData
    id:string;                          // the label's htmlFor points at the search box
    defaultValue?:string;
    placeholder?:string;
    onChange?:(value:string)=>void;     // runs when a value is picked or cleared
    sendValues?:{[label:string]:string}; // label to the value sent , when the two differ , like a product name to its page
    allowCustom?:boolean;               // typed text that is not in the list is kept as the value
}

export type AddressFieldsProps = {
    defaults:AddressDefaults | null;
    errors:CheckoutErrors;
    onFieldChange:(field:CheckoutField)=>void;
}

export type AddressCardProps = {
    address:SavedAddress;
    isSelected?:boolean;                 // checkout : the picked card gets the dark border
    onSelect?:(id:string)=>void;         // only checkout passes it , the card body becomes a click
    onEdit:(address:SavedAddress)=>void;
}

export type AddAddressCardProps = {
    isSelected?:boolean;
    isDisabled?:boolean;
    onClick:()=>void;
}

export type AddressModalProps = {
    address:SavedAddress | null;         // null = add a new address , otherwise edit this one
    onClose:()=>void;
}

export type ShareLink = {
    label:string;
    icon:string;                       // font awesome classes , fa-brands fa-whatsapp
    href:string;
}

export type ShareModalProps = {
    url:string;
    text:string;
    onClose:()=>void;
}

export type ImageModalProps = {
    img:string;
    alt:string;
    onClose:()=>void;
}

export type AddressErrors = {
    label?:string;
    name?:string;
    phone?:string;
    city?:string;
    state?:string;
    pincode?:string;
    address?:string;
    landmark?:string;
}

export type AddressField = 'label' | 'name' | 'phone' | 'city' | 'state' | 'pincode' | 'address' | 'landmark'

// an axios error , the backend sends one message or a list when several fields fail
export type ApiError = {
    response?:{status?:number , data?:{message?:string | string[]}};    // 409 means the same order was just placed
}

export type PaymentMethod = 'card' | 'upi' | 'cod'

export type PaymentOption = {
    value:PaymentMethod;
    label:string;
    hint:string;
    icon:string;                         // font awesome icon class
}

export type DeliveryOption = 'standard' | 'free' | 'fast'

export type CheckoutSummaryProps = {
    orderItems:Cart[] | null;            // null until loaded
    delivery:DeliveryOption;
}

// the free delivery bar on the shipping step , amount is the order after the promo discount
export type FreeDeliveryProgressProps = {
    amount:number;
    freeFrom:number;                     // the admin's free delivery amount
}

// shop wide settings the admin changes
export type ShopSetting = {
    freeDeliveryFrom:number;             // an order of this amount or more , after the promo discount , gets free delivery
    codLimit:number;                     // cash on delivery only up to this total , 0 means no limit
    deliveryFee?:number;                 // the standard delivery fee , missing on an older record
    contactPhone?:string;                // empty hides that line in the footer
    contactEmail?:string;
    contactAddress?:string;
}

export type SettingState = {
    freeDeliveryFrom:number | null;      // null until it is loaded , so nothing shows free by mistake
    codLimit:number;                     // 0 until it is loaded , the server checks it again on every order
    deliveryFee:number;                  // the standard fee , 40 until it is loaded
    contactPhone:string;
    contactEmail:string;
    contactAddress:string;
    loading:boolean;
    error:string;
    saving:boolean;
}

// each settings box saves its own value
export type SettingBody = {
    freeDeliveryFrom?:number;
    codLimit?:number;
    deliveryFee?:number;
    contactPhone?:string;
    contactEmail?:string;
    contactAddress?:string;
}

// the store contact box , all three save together
export type ContactErrors = {
    contactPhone?:string;
    contactEmail?:string;
    contactAddress?:string;
}

export type SettingResponse = {
    data:ShopSetting;
    message?:string;
}

export type SaveSettingQuery = {
    body:SettingBody;
    token:string;
}

// the home page sale section , one record the admin edits
export type Sale = {
    _id:string;
    leftImage:string;
    leftImageAlt:string;
    rightImage:string;
    rightImageAlt:string;
    heading:string;
    description:string;
    link:string;                         // a shop page , like /special/smartphones
    bgImage:string;                      // '' for none , the colour shows instead
    bgColor:string;                      // #000000
    updatedAt:string;
}

export type SaleBody = {
    leftImage:string;
    leftImageAlt:string;
    rightImage:string;
    rightImageAlt:string;
    heading:string;
    description:string;
    link:string;
    bgImage:string;
    bgColor:string;
}

export type SaleResponse = {
    data:Sale | null;                    // null until the admin saves it once
    message?:string;
}

export type SaleState = {
    sale:Sale | null;
    loading:boolean;
    error:string;
    saving:boolean;
}

// the home page showcase , tile 1 is the wide top tile , 2 and 3 the small tiles , 4 the big tile with the button
export type Showcase = {
    _id:string;
    image1:string;
    imageAlt1:string;
    title1:string;
    description1:string;
    image2:string;
    imageAlt2:string;
    title2:string;
    description2:string;
    image3:string;
    imageAlt3:string;
    title3:string;
    description3:string;
    image4:string;
    imageAlt4:string;
    title4:string;
    description4:string;
    link:string;                         // the button of tile 4 opens it , like /special/laptops
    link1?:string;                       // the page tiles 1 to 3 open , missing on a showcase saved before them
    link2?:string;
    link3?:string;
    updatedAt:string;
    prices?:ShowcasePrices;              // read only , the price of each tile that opens one product
}

export type TilePrice = {
    price:number;
    discount:number;
}

export type ShowcasePrices = {
    link?:TilePrice;
    link1?:TilePrice;
    link2?:TilePrice;
    link3?:TilePrice;
}

export type ShowcaseBody = {
    image1:string;
    imageAlt1:string;
    title1:string;
    description1:string;
    image2:string;
    imageAlt2:string;
    title2:string;
    description2:string;
    image3:string;
    imageAlt3:string;
    title3:string;
    description3:string;
    image4:string;
    imageAlt4:string;
    title4:string;
    description4:string;
    link:string;
    link1:string;
    link2:string;
    link3:string;
}

export type ShowcaseResponse = {
    data:Showcase | null;                // null until the admin saves it once
    message?:string;
}

export type ShowcaseState = {
    showcase:Showcase | null;
    loading:boolean;
    error:string;
    saving:boolean;
}

export type ShowcaseImageSlot = 'image1' | 'image2' | 'image3' | 'image4'

export type ShowcaseFiles = {
    image1:File | null;
    image2:File | null;
    image3:File | null;
    image4:File | null;
}

export type ShowcasePreviews = {
    image1:string;
    image2:string;
    image3:string;
    image4:string;
}

// a new key empties the file box after a remove
export type ShowcaseImageKeys = {
    image1:number;
    image2:number;
    image3:number;
    image4:number;
}

// body holds the saved urls , a picked file is uploaded and its url replaces the one in body
export type SaveShowcaseQuery = {
    body:ShowcaseBody;
    files:ShowcaseFiles;
    token:string;
}

export type ShowcaseField = 'image1' | 'imageAlt1' | 'title1' | 'description1' | 'image2' | 'imageAlt2' | 'title2' | 'description2' | 'image3' | 'imageAlt3' | 'title3' | 'description3' | 'image4' | 'imageAlt4' | 'title4' | 'description4' | 'link' | 'link1' | 'link2' | 'link3'

export type ShowcaseErrors = {
    image1?:string;
    imageAlt1?:string;
    title1?:string;
    description1?:string;
    image2?:string;
    imageAlt2?:string;
    title2?:string;
    description2?:string;
    image3?:string;
    imageAlt3?:string;
    title3?:string;
    description3?:string;
    image4?:string;
    imageAlt4?:string;
    title4?:string;
    description4?:string;
    link?:string;
    link1?:string;
    link2?:string;
    link3?:string;
}

// one tile of the admin form , the names of its four fields
export type ShowcaseTileProp = {
    image:ShowcaseImageSlot;
    imageAlt:'imageAlt1' | 'imageAlt2' | 'imageAlt3' | 'imageAlt4';
    title:'title1' | 'title2' | 'title3' | 'title4';
    description:'description1' | 'description2' | 'description3' | 'description4';
    link:'link1' | 'link2' | 'link3' | 'link';      // tile 4 opens its page from the Shop now button , the others from the whole tile
    label:string;
    titleNote:string;
}

export type ShowcaseFormProps = {
    showcase:Showcase | null;            // null the first time , the form starts empty
}

export type SaleFormProps = {
    sale:Sale | null;                    // null the first time , the form starts empty
}

export type SaleImageSlot = 'leftImage' | 'rightImage' | 'bgImage'

export type SaleFiles = {
    leftImage:File | null;
    rightImage:File | null;
    bgImage:File | null;
}

export type SalePreviews = {
    leftImage:string;
    rightImage:string;
    bgImage:string;
}

// a new key empties the file box after a remove
export type SaleImageKeys = {
    leftImage:number;
    rightImage:number;
    bgImage:number;
}

// body holds the saved urls , a picked file is uploaded and its url replaces the one in body
export type SaveSaleQuery = {
    body:SaleBody;
    files:SaleFiles;
    token:string;
}

export type SaleField = 'leftImage' | 'leftImageAlt' | 'rightImage' | 'rightImageAlt' | 'heading' | 'description' | 'link' | 'bgImage' | 'bgColor'

export type SaleErrors = {
    leftImage?:string;
    leftImageAlt?:string;
    rightImage?:string;
    rightImageAlt?:string;
    heading?:string;
    description?:string;
    link?:string;
    bgImage?:string;
    bgColor?:string;
}

export type DeliveryChoice = {
    value:DeliveryOption;
    label:string;
    hint:string;
    fee:number;                          // ₹
    days:number;                         // days after the order date
    isOffered:boolean;                   // false for the old options , they only label past orders
}

export type Order = {
    _id:string;
    items:OrderItem[];
    address:OrderAddress;
    paymentMethod?:PaymentMethod;        // orders placed before payment methods have none
    deliveryOption?:DeliveryOption;      // orders placed before delivery options have none , they were free
    deliveryFee?:number;
    subtotal?:number;
    promoCode?:string;                   // empty or missing when no code was used
    discount?:number;                    // what the code took off the subtotal
    pointsEarned?:number;                // reward points this order gives once delivered , orders placed before points have none
    pointsUsed?:number;                  // reward points spent on this order
    pointsDiscount?:number;              // the rupees the spent points took off
    expectedDelivery?:string;
    total:number;
    status:OrderStatus;
    createdAt:string;
    updatedAt?:string;
    deliveredAt?:string;                 // orders delivered before this existed have none , updatedAt stands in
    shippedAt?:string;                   // orders shipped before this existed have none
    cancelledAt?:string;
    cancelledBy?:'' | 'shopper' | 'store';
    cancelReason?:CancelReason | '';
    courier?:string;                     // filled by the admin when it ships , may be empty
    trackingNumber?:string;
    orderNumber?:number;                 // SUP-10234 , older orders get one when the server starts
    packedAt?:string;                    // orders from before these steps have none
    outForDeliveryAt?:string;
}

export type CancelReason = 'out_of_stock' | 'not_reachable' | 'address_issue' | 'payment_failed' | 'other'

export type CancelReasonOption = {
    value:CancelReason;
    label:string;
}

// one step of the shopper's order timeline , the date is missing on older orders
export type OrderTimelineStep = {
    label:string;
    date:string;
    isDone:boolean;
}

export type OrderTimelineProps = {
    order:Order;
}

// the admin picks why , the shopper reads it on their order page
export type CancelOrderModalProps = {
    order:AdminOrder;
    onClose:()=>void;
}

export type ShipOrderModalProps = {
    order:AdminOrder;
    onClose:()=>void;
}

export type ShipValues = {
    courier:string;
    trackingNumber:string;
}

export type ShipErrors = {
    courier?:string;
    trackingNumber?:string;
}

export type ShipField = 'courier' | 'trackingNumber'

// the shopper's reward points , credited are usable , pending wait for their orders to be delivered
export type RewardPoints = {
    credited:number;
    pending:number;
    nextExpiry:PointsExpiry | null;      // the points that expire first , null when there are none
    expiries:PointsExpiry[];             // every batch with its own date , the soonest first
}

export type PointsExpiry = {
    points:number;
    expiresAt:string;
}

export type PointsResponse = {
    data:RewardPoints;
}

export type OrderState = {
    items:Order[];
    points:RewardPoints;                 // shown on the account dashboard
    loading:boolean;
    error:string;
    saving:boolean;                      // a form save is running
    savingId:string;                     // the row being changed , '' when none
    placeStatus:SaveStatus;              // checkout goes to /order on 'saved'
    promo:PromoCheck | null;             // the applied code , checkout keeps it until the order is placed
    promoStatus:SaveStatus;              // apply is checking a code
    promoError:string;                   // shown under the promo box
}

export type OrderBody = {
    address:OrderAddressBody;
    buyNow?:CartItemBody;                // only for buy now , the order is this product and the cart is left alone
    items?:CartItemBody[];               // checkout from the cart , only these products leave the cart
    paymentMethod:PaymentMethod;
    deliveryOption:DeliveryOption;
    promoCode?:string;                   // only when a code is applied
    pointsToUse?:number;                 // how many points the shopper spends , the server lowers it to what is allowed
}

export type OrderStatusBody = {
    status:OrderStatus;
    cancelReason?:CancelReason;
    courier?:string;
    trackingNumber?:string;
}

export type OrderUser = {
    _id:string;
    name:string;
    email:string;
}

export type AdminOrder = Order & {
    user:OrderUser | null;               // null when the user was deleted
}

export type AdminOrderState = {
    items:AdminOrder[];
    loading:boolean;
    error:string;
    savingId:string;                     // the row being changed , '' when none
}

export type CheckoutErrors = {
    name?:string;
    phone?:string;
    city?:string;
    state?:string;
    pincode?:string;
    address?:string;
    landmark?:string;
}

export type CheckoutField = 'name' | 'phone' | 'city' | 'state' | 'pincode' | 'address' | 'landmark'

export type CardErrors = {
    cardholder?:string;
    cardNumber?:string;
    expiry?:string;
    cvv?:string;
}

export type CardField = 'cardholder' | 'cardNumber' | 'expiry' | 'cvv'

// the category a product points to , null when that category was deleted
export type ProductCategory = {
    _id:string;
    name:string;
}

export type Product = {
    _id:string;
    slug?:string;                        // the readable address , missing until the server has made one
    title:string;
    price:number;
    category:ProductCategory | null;
    rating:number;
    discount?:number;                    // missing on products saved without one
    images:string[];
    brand?:string;                       // the category and search lists send it , the special page filters by it
    stock?:number;                       // the shop lists send it , a card without it never shows sold out
    reviews?:ProductReview[];            // only the approved ones , the cards show how many
}

// one brand in the special page filter , count is how many products it would show
export type BrandCount = {
    brand:string;
    count:number;
}

// a quick price chip on the special page , null means no limit on that side
export type PriceRange = {
    label:string;
    min:number | null;
    max:number | null;
}

export type ProductState = {
    items:Product[];
    loading:boolean;
    error:string;
    isSearch:boolean;                    // the category had no products , so these come from a search
}

// an approved review on the product page , the server leaves out pending and rejected ones
export type ProductReview = {
    _id:string;
    rating:number;
    comment:string;
    createdAt:string;
    reviewerName:string;                 // the server sends no email , product data is public
    verified?:boolean;
    images?:string[];
}

export type ProductExtra = {
    tags:string[];
    stock:number;
    warrantyInformation:string;
    shippingInformation:string;
    reviews:ProductReview[];
    description:string;
    returnPolicy:string;
    brand?:string;
    sku:string;
    weight:number;
    dimensions:{width:string , height:string , depth:string};
}

// one chunk of a product list , from ?skip=&limit=
export type PagedProducts = {
    data:Product[];
    total:number;
    hasMore:boolean;
    suggestion?:string;                  // a search with a typo , the words the server searched instead
}

export type HomeProductQuery = {
    category:string;
    search:string;
    skip:number;                         // 0 starts the list again , more adds the next chunk
}

export type HomeProductState = {
    items:Product[];
    total:number;
    hasMore:boolean;
    loading:boolean;                     // the first chunk
    loadingMore:boolean;                 // the next chunks
    error:string;
    latestRequestId:string;              // only this request's answer is kept
    suggestion:string;                   // empty unless a typo was corrected , lipstik shows lipstick
}

export type CategoryButtonProps = {
    useCategory:string;
    category:string;
    label:string;
    image:string;
    handleCategory:(category:string)=>void;
}

export type MovingLinkProps = {
    to:string;
    label:string;
    color?:string;
    bg?:string;
}

// one link in a bread crumb , home is added by the component
export type Crumb = {
    label:string;
    to:string;
}

export type BreadcrumbProps = {
    crumbs:Crumb[];
    variant?:string;                     // extra classes on the row , like a bottom margin
    isPlain?:boolean;                    // the cart look : regular text , an underlined home link
}

export type LogoProps = {
    variant?:string;
    color?:string;
    isAdmin?:boolean;
}

export type AdminPageHeaderProps = {
    title:string;
    subtitle:string;
    // page name after "Dashboard /" , leave out on the dashboard itself
    crumb?:string;
    // element on the right side of the header , like a button or a tag
    action?:ReactNode;
}

export type RadioOptionProps = {
    name: string
    label: string
    value?: string
    defaultChecked?: boolean
    variant?:string
}

export type AdminLoginErrors = {
    email?:string;
    password?:string;
}

export type AdminLoginField = 'email' | 'password'

// what collectErrors returns , it fits every <Form>Errors type
export type FieldErrors = {[field:string]:string}

export type LoginValues = {
    email:string;
    password:string;
}

export type RegisterValues = {
    username:string;
    email:string;
    password:string;
}

// the login and register forms share one errors object
export type LoginErrors = {
    username?:string;
    email?:string;
    password?:string;
}

export type SearchBarProps = {
    id:string;                           // header and menu each render one , ids stay unique
    variant:string;                     // classes on the form , like where it shows
    errorVariant?:string;                // classes on the error , the header floats it
    onSearch?:()=>void;                  // runs after a valid search , the menu closes itself
}

export type ForgotPasswordValues = {
    email:string;
}

export type ForgotPasswordErrors = {
    email?:string;
}

export type ForgotPasswordBody = {
    email:string;
}

// the admin sign in has its own forgot password , only an admin account gets a link
export type ForgotPasswordQuery = {
    email:string;
    isAdmin:boolean;
}

export type ResetPasswordValues = {
    newPassword:string;
    confirmPassword:string;
}

export type ResetPasswordErrors = {
    newPassword?:string;
    confirmPassword?:string;
}

export type ResetPasswordField = 'newPassword' | 'confirmPassword'

export type ResetPasswordBody = {
    token:string;                        // from the link in the email
    newPassword:string;
    confirmPassword:string;
}

// the reset password form needs the token from the url
export type ResetPasswordFormProps = {
    token:string;
}

export type ForgotPasswordResponse = {
    message:string;
}

export type LoginBody = {
    email:string;
    password:string;
}

export type RegisterBody = {
    name:string;
    email:string;
    password:string;
}

export type LogoutBody = {
    refreshToken:string;
}

export type TokenPair = {
    accessToken:string;
    refreshToken:string;
}

// login , register and admin login all answer with the user and a new token pair
export type AuthResponse = {
    data:{
        user:{name:string , email:string , role:string};
        accessToken:string;
        refreshToken:string;
    };
    message:string;
}

// what the api client needs from the store to renew an expired access token
export type AuthHandlers = {
    getAccessToken:()=>string;
    getRefreshToken:()=>string;
    saveTokens:(tokens:TokenPair)=>void;
    signOut:()=>void;
}

// every saved field except reviews , the admin table shows them when a row opens
export type AdminProduct = {
    _id:string;
    title:string;
    slug?:string;
    category:ProductCategory | null;
    price:number;
    discount?:number;
    stock:number;
    rating?:number;
    weight?:number;
    brand?:string;
    sku?:string;
    description?:string;
    tags?:string[];
    dimensions?:{width:string , height:string , depth:string};
    returnPolicy?:string;
    warrantyInformation?:string;
    shippingInformation?:string;
    images:string[];
    createdAt?:string;
    updatedAt?:string;
}

export type AdminProductState = {
    items:AdminProduct[];
    loading:boolean;
    error:string;
}

// one page of the admin product table , the server does the search and filters
export type AdminProductQuery = {
    page:number;
    search:string;
    category:string;                     // a category id , '' is every category
    stock:string;                        // 'in' , 'low' or 'out' , '' is any
    token:string;
}

export type AdminProductPage = {
    data:AdminProduct[];
    total:number;
    page:number;                         // a page past the end comes back as the last one
    totalPages:number;
}

export type AdminProductPageState = {
    items:AdminProduct[];
    total:number;
    page:number;
    totalPages:number;
    loading:boolean;
    error:string;
    latestRequestId:string;              // only this request's answer is kept
    saving:boolean;                      // a form save is running
    savingId:string;                     // the row being changed , '' when none
    saveStatus:SaveStatus;               // the form reacts when it turns 'saved'
    saveError:string;
    removeStatus:SaveStatus;             // the page reacts when a delete turns 'saved'
    importStatus:ImportStatus;           // checking the file , adding its rows , or done
    importResult:ImportProductsResult | null;      // the server's answer for the chosen file
    importError:string;
}

export type ImportStatus = 'idle' | 'checking' | 'checked' | 'adding' | 'added' | 'failed'

// one row of an imported csv , as the server checked it , row 2 is the first product under the header
export type ImportRowResult = {
    row:number;
    title:string;
    category:string;
    price?:number;
    discount?:number;
    stock?:number;
    image:string;                        // the first image link , shown as a small preview
    errors:string[];                     // empty when the row is ready to add
}

export type ImportProductsResult = {
    rows:ImportRowResult[];
    ready:number;                        // rows with no errors
    added:number;                        // 0 on a check , the new products after an import
}

export type ImportProductsResponse = {
    data:ImportProductsResult;
    message?:string;
}

export type ImportProductsBody = {
    csv:string;
    dryRun:boolean;                      // true only checks the rows , nothing is added
}

export type ImportProductsQuery = {
    body:ImportProductsBody;
    token:string;
}

export type ImportProductsModalProps = {
    onClose:()=>void;
    onImported:()=>void;                 // the page loads its list again
}

export type StatCardProps = {
    icon:string;
    label:string;
    value:string;
    variant:string;
    aos:string;
    note?:string;                        // a small line under the value
}

// one card of the dashboard to do row , it opens the page where the work is
export type TodoCardProps = {
    icon:string;
    label:string;
    count:number;
    to:string;
    variant:string;
}

// today's revenue on the admin dashboard , days are india time , cancelled orders not counted
export type TodayStats = {
    date:string;                         // YYYY-MM-DD
    revenue:number;
    orders:number;
    yesterdayRevenue:number;
}

export type TodayStatsResponse = {
    data:TodayStats;
}

// every wishlist route answers with the user's whole list , newest saved first
export type WishlistResponse = {
    data:Product[];
    message:string;
}

export type WishlistQuery = {
    productId:string;
    token:string;
}

export type WishlistState = {
    items:Product[];
    loading:boolean;
    savingId:string;                     // the product being added or removed , '' when none
    pendingId:string;                    // tapped the heart while signed out , saved right after login , '' when none
}

export type WishlistButtonProps = {
    productId:string;
    variant?:string;                   // the product page shows it as a round icon , not on a card
    label?:string;                     // the wishlist page names what the filled heart does
}

// "notify me" answers with the ids of every product the shopper waits for
export type StockAlertResponse = {
    data:string[];
    message?:string;
}

export type StockAlertQuery = {
    productId:string;
    token:string;
}

export type StockAlertState = {
    productIds:string[];
    savingId:string;                     // the product being added or removed , '' when none
    error:string;
}

export type NotifyMeButtonProps = {
    productId:string;
    variant?:string;
    className?:string;
    isCard?:boolean;                     // a product card is narrow on phones , so the label turns short there
}

export type ProductBody = {
    title:string;
    category:string;                     // the category _id
    brand:string;
    price:number;
    discount:number;                     // percent off , 0 when there is none
    rating:number;
    weight?:number;                      // kg , left out when the box is empty
    stock:number;
    description:string;
    tags:string[];
    dimensions?:{width:string , height:string , depth:string};      // left out unless all three are filled
    returnPolicy:string;
    warrantyInformation:string;
    shippingInformation:string;
    images:string[];
}

export type ProductErrors = {
    images?:string;
    title?:string;
    category?:string;
    brand?:string;
    price?:string;
    discount?:string;
    rating?:string;
    weight?:string;
    stock?:string;
    description?:string;
    tags?:string;
    width?:string;
    height?:string;
    depth?:string;
    returnPolicy?:string;
    warrantyInformation?:string;
    shippingInformation?:string;
}

export type ProductField = 'images' | 'title' | 'category' | 'brand' | 'price' | 'discount' | 'rating' | 'weight' | 'stock' | 'description' | 'tags' | 'width' | 'height' | 'depth' | 'returnPolicy' | 'warrantyInformation' | 'shippingInformation'

// a png or jpeg picked in the product dialog , uploaded to cloudinary only when the form is saved
export type NewImage = {
    file:File;
    preview:string;                      // blob url for the preview tile
}

export type ProductModalProps = {
    product:AdminProduct | null;         // null = add a new product , otherwise edit this one
    onClose:()=>void;
    onSaved:()=>void;
}

export type DeleteProductModalProps = {
    product:AdminProduct;
    onClose:()=>void;
    onDeleted:()=>void;
}

export type ProductDetail = {
    _id:string;
    title:string;
    category:ProductCategory | null;
    brand?:string;
    sku:string;
    price:number;
    discount?:number;
    rating?:number;
    weight?:number;
    stock:number;
    description:string;
    tags?:string[];
    dimensions?:{width:string , height:string , depth:string};
    returnPolicy?:string;
    warrantyInformation?:string;
    shippingInformation?:string;
    images:string[];
}

// products point to a category by its id : product.category._id === category._id
export type Category = {
    _id:string;
    name:string;
    image:string;
    coverImage?:string;                  // wide picture for the home popular picks , empty when not set
    description?:string;
    productCount:number;
}

export type TrendingCategory = {
    _id:string;
    name:string;
    image:string;
    coverImage?:string;
    description?:string;
    orderCount:number;                   // how many orders it was in , cancelled ones left out
}

export type CategoryViewProps = {
    category:Category;
    products:AdminProduct[];             // only this category's products
    loading:boolean;
    error:string;
    onClose:()=>void;
    onEdit:(category:Category)=>void;
}

export type CategoryState = {
    items:Category[];
    loading:boolean;
    error:string;
    trending:TrendingCategory[];
    trendingLoading:boolean;
    saving:boolean;                      // a form save is running
    savingId:string;                     // the row being changed , '' when none
    saveStatus:SaveStatus;               // the form reacts when it turns 'saved'
    saveError:string;
    removeStatus:SaveStatus;             // the page reacts when a delete turns 'saved'
}

export type CategoryBody = {
    name:string;
    image:string;
    coverImage?:string;
    description?:string;
}

// a banner saved in the old layout has none of these , isLiveBanner keeps it off the home page
export type Banner = {
    _id:string;
    line1:string;                        // the four headline lines , written letter by letter
    line2:string;
    line3:string;
    line4:string;
    eyebrow:string;                      // the small red heading , FRESH PICKS!
    description:string;
    tagline:string;
    topImage:string;
    topImageAlt:string;
    midImage:string;
    midImageAlt:string;
    boxImage:string;                     // empty when the banner has no box image
    boxImageAlt:string;
    link?:string;                        // the shop now button's page , banners saved before it go to the product list
    isActive?:boolean;                   // false hides it , missing on old banners means shown
    startsAt?:string;                    // yyyy-mm-dd , empty or missing means no start date
    endsAt?:string;                      // yyyy-mm-dd , empty or missing means no end date
    createdAt?:string;
    updatedAt?:string;
    price?:TilePrice | null;             // read only , set when the banner opens one product
}

export type BannerImageSlot = 'topImage' | 'midImage' | 'boxImage'

// one entry per image of the banner form
export type BannerImageProp = {
    slot:BannerImageSlot;
    alt:'topImageAlt' | 'midImageAlt' | 'boxImageAlt';
    label:string;
    note:string;
    isRequired:boolean;
}

export type BannerFiles = {
    topImage:File | null;
    midImage:File | null;
    boxImage:File | null;
}

// a saved url or a picked file's preview , empty means no image
export type BannerPreviews = {
    topImage:string;
    midImage:string;
    boxImage:string;
}

// a new key empties a file input after its image is removed
export type BannerImageKeys = {
    topImage:number;
    midImage:number;
    boxImage:number;
}

export type HeroSlideProps = {
    banner:Banner;
    play:number;                         // goes up each time the slide comes on screen , so aos plays it again
}

export type ImageFieldProps = {
    label:string;
    id:string;
    preview:string;                      // empty hides the preview and the remove button
    note:string;
    isRequired:boolean;
    error?:string;
    onPick:(input:HTMLInputElement)=>void;
    onRemove:()=>void;
}

export type BannerModalProps = {
    banner?:Banner | null;             // set to edit this banner , left out to add a new one
    onClose:()=>void;
}

export type DeleteBannerModalProps = {
    banner:Banner;
    onClose:()=>void;
}

// the review and the status the admin picked , waiting for a yes in the confirm modal
export type ReviewDecision = {
    review:AdminReview;
    status:ReviewStatus;
}

export type OrderStatusChange = {
    order:AdminOrder;
    status:OrderStatus;                // the status the admin picked , waiting for the confirm
}

export type ConfirmModalProps = {
    icon:string;                       // font awesome name , fa-right-from-bracket
    title:string;
    text:string;
    label:string;                      // the confirm button text
    variant?:string;                   // class for the confirm button , btn-danger for a risky action
    action:()=>void;                   // runs when the user confirms
    onClose:()=>void;
}

export type BannerField = 'line1' | 'line2' | 'line3' | 'line4' | 'eyebrow' | 'description' | 'tagline' | 'topImage' | 'topImageAlt' | 'midImage' | 'midImageAlt' | 'boxImage' | 'boxImageAlt' | 'link' | 'endsAt'


export type BannerViewProps = {
    banner:Banner;
    onClose:()=>void;
}

export type BannerState = {
    items:Banner[];
    loading:boolean;
    error:string;
    saving:boolean;                      // a form save is running
    savingId:string;                     // the row being changed , '' when none
    saveStatus:SaveStatus;               // the form reacts when it turns 'saved'
    saveError:string;
    removeStatus:SaveStatus;             // the page reacts when a delete turns 'saved'
}

export type BannerBody = {
    line1:string;
    line2:string;
    line3:string;
    line4:string;
    eyebrow:string;
    description:string;
    tagline:string;
    topImage:string;
    topImageAlt:string;
    midImage:string;
    midImageAlt:string;
    boxImage:string;
    boxImageAlt:string;
    link:string;
    isActive:boolean;
    startsAt:string;
    endsAt:string;
}

export type BannerErrors = {
    line1?:string;
    line2?:string;
    line3?:string;
    line4?:string;
    eyebrow?:string;
    description?:string;
    tagline?:string;
    topImage?:string;
    topImageAlt?:string;
    midImage?:string;
    midImageAlt?:string;
    boxImage?:string;
    boxImageAlt?:string;
    link?:string;
    endsAt?:string;
}

export type CategoryErrors = {
    name?:string;
    image?:string;
    coverImage?:string;
    description?:string;
}

export type CategoryField = 'name' | 'image' | 'coverImage' | 'description'

export type PromoType = 'percent' | 'flat'

export type Promo = {
    _id:string;
    code:string;
    type:PromoType;
    value:number;
    maxDiscount?:number | null;          // only for a percent code , empty means no cap
    minOrder:number;
    startsAt?:string | null;
    endsAt?:string | null;
    usageLimit?:number | null;           // empty means unlimited
    perUserLimit:number;
    usedCount:number;
    isActive:boolean;
    description:string;
    createdAt:string;
    orders?:number;                      // orders with this code that were not cancelled
    revenue?:number;                     // what those orders came to
    discountGiven?:number;
}

export type PromoState = {
    items:Promo[];
    loading:boolean;
    error:string;
    saving:boolean;                      // a form save is running
    savingId:string;                     // the row being changed , '' when none
    saveStatus:SaveStatus;               // the form reacts when it turns 'saved'
    saveError:string;
    removeStatus:SaveStatus;             // the page reacts when a delete turns 'saved'
    codeError:string;                    // a taken code , shown under the code box
}

export type PromoBody = {
    code:string;
    type:PromoType;
    value:number;
    maxDiscount:number | null;
    minOrder:number;
    startsAt:string | null;
    endsAt:string | null;
    usageLimit:number | null;
    perUserLimit:number;
    isActive:boolean;
    description:string;
}

export type PromoErrors = {
    code?:string;
    type?:string;
    value?:string;
    maxDiscount?:string;
    minOrder?:string;
    startsAt?:string;
    endsAt?:string;
    usageLimit?:string;
    perUserLimit?:string;
    description?:string;
}

export type PromoField = 'code' | 'type' | 'value' | 'maxDiscount' | 'minOrder' | 'startsAt' | 'endsAt' | 'usageLimit' | 'perUserLimit' | 'description'

// checkout asks what a code takes off the items the order will send
export type PromoCheckBody = {
    code:string;
    buyNow?:CartItemBody;
    items?:CartItemBody[];
}

export type PromoCheck = {
    code:string;
    description:string;
    subtotal:number;
    discount:number;
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected'

export type AdminReview = {
    _id:string;
    productId:string;
    rating:number;
    comment?:string;
    reviewerName:string;
    reviewerEmail:string;
    status?:ReviewStatus;                // old reviews have no status , they count as approved
    verified?:boolean;                   // the writer received this product
    images?:string[];                    // reviews written before photos have none
    createdAt:string;
}

export type ReviewStatusBody = {
    status:ReviewStatus;
}

// many reviews at once , from the admin list
export type ReviewsStatusBody = {
    ids:string[];
    status:ReviewStatus;
}

// an approved review from /review/latest , the server leaves out the email
export type LatestReview = {
    _id:string;
    rating:number;
    comment?:string;
    reviewerName:string;
    verified?:boolean;
    images?:string[];
    createdAt:string;
    product?:{_id:string , title:string , slug?:string , image?:string};
}

export type ReviewNewProps = {
    index:number;
    reviewCount:number;
    rating:number;
    reviewerName:string;
    comment:string;
    designation:string;                  // the small line under the name
    image?:string;                       // the product's photo in the corner disc , empty shows the person icon
    imageAlt?:string;
    to?:string;                          // the product page , the card opens it
}

// a shopper on the admin customers page , with their orders newest first
export type CustomerOrder = {
    _id:string;
    orderNumber?:number;
    total:number;
    status:OrderStatus;
    createdAt:string;
    items:number;
}

export type Customer = {
    _id:string;
    name:string;
    email:string;
    joinedAt:string;
    orderCount:number;
    spent:number;                        // orders that were not cancelled
    lastOrderAt:string | null;
    orders:CustomerOrder[];
}

export type CustomerState = {
    items:Customer[];
    loading:boolean;
    error:string;
}

export type CustomerRowProps = {
    customer:Customer;
    isOpen:boolean;
    onToggle:()=>void;
}

// the banner form's text , read on every change so the preview follows it
export type BannerDraft = {
    line1:string;
    line2:string;
    line3:string;
    line4:string;
    eyebrow:string;
    description:string;
    tagline:string;
}

export type ShowcasePriceProps = {
    tile:TilePrice | undefined;          // undefined when the tile opens a category
    isLight?:boolean;                    // white text on the dark tile
}

export type BannerPreviewProps = {
    draft:BannerDraft;
    previews:BannerPreviews;
}

// a shopper's words about supple , kept in constants/testimonials.ts
export type Testimonial = {
    name:string;
    designation:string;
    rating:number;
    comment:string;
}

export type ReviewState = {
    items:AdminReview[];
    loading:boolean;
    error:string;
    latest:LatestReview[];               // the home page reviews
    latestLoading:boolean;
    saving:boolean;                      // a form save is running
    savingId:string;                     // the row being changed , '' when none
    sendStatus:SaveStatus;               // the review modal closes on 'saved'
}

export type ReviewBody = {
    productId:string;
    rating:number;
    comment:string;
    images?:string[];                    // filled by the send thunk after the upload
}

export type ReviewErrors = {
    rating?:string;
    images?:string;
    reviewerName?:string;
    reviewerEmail?:string;
    comment?:string;
}

export type ReviewField = 'rating' | 'reviewerName' | 'reviewerEmail' | 'comment'

// the photos under a review , nothing is drawn when there are none
export type ReviewPhotosProps = {
    images?:string[];
    alt:string;
}

export type ReviewFormProps = {
    product:Product;
}

export type ReviewProps = {
    review:ProductReview;
}

export type StarsProps = {
    rating:number;
}

export type CheckboxProps = {
    label:string;
    checked:boolean;
    onChange:()=>void;
}

export type ChoiceInputProps = {
    type:'radio' | 'checkbox';
    name?:string;
    value?:string;
    checked?:boolean;
    defaultChecked?:boolean;
    isDisabled?:boolean;
    className?:string;
    onChange?:()=>void;
}

export type SelectOption = {
    value:string;
    label:string;
}

export type SelectProps = {
    name:string;
    id?:string;
    title?:string;
    options:SelectOption[];
    defaultValue?:string;
    value?:string;                       // a controlled select , it always shows this value
    isDisabled?:boolean;
    className?:string;
    onChange?:(value:string)=>void;
}

export type MyNameBody = {
    name:string;
}

export type MyNameResponse = {
    data:{name:string; email:string;};
    message:string;
}

export type MyPasswordBody = {
    currentPassword:string;
    newPassword:string;
    confirmPassword:string;
}

// every other device is logged out , this one gets a fresh pair
export type MyPasswordResponse = {
    data:TokenPair;
    message:string;
}

export type PasswordErrors = {
    currentPassword?:string;
    newPassword?:string;
    confirmPassword?:string;
}

export type PasswordField = 'currentPassword' | 'newPassword' | 'confirmPassword'

export type AccountModalProps = {
    onClose:()=>void;
}

export type DeleteMeBody = {
    password:string;
}

export type DeleteMeResponse = {
    message:string;
}

export type DeleteMeQuery = {
    body:DeleteMeBody;
    token:string;
}

// the account is gone , the page signs out like a logout
export type DeleteAccountModalProps = {
    onClose:()=>void;
    onDeleted:()=>void;
}

// logout sits at the end of the profile on phones , the menu above stays short
export type UserProfileProps = {
    onDeleted:()=>void;
}

// one shared admin feed , the message is saved as text when the order or review happens
export type AdminNotification = {
    _id:string;
    type:'order' | 'review' | 'return';
    message:string;
    order?:string;
    review?:string;
    returnRequest?:string;
    read:boolean;
    createdAt:string;
}

export type NotificationListResponse = {
    data:AdminNotification[];
    total:number;
    unread:number;
    hasMore:boolean;
}

export type UnreadCountResponse = {
    data:{unread:number;};
}

export type ReadAllResponse = {
    data:{updated:number;};
    message:string;
}

export type NotificationQuery = {
    skip:number;
    token:string;
}

export type NotificationState = {
    items:AdminNotification[];           // the /admin/notification page
    latest:AdminNotification[];          // the 2 newest , for the bell panel
    unread:number;
    total:number;
    hasMore:boolean;
    loading:boolean;
    latestLoading:boolean;
    error:string;
    unreadLoaded:boolean;                // false until the first count arrives , so loading the app is not news
    arrivals:number;                     // goes up when the stream brings a new one or comes back after a drop , lists reload on it
}

// the product a notification is about , filled in by the list route
// any loaded product a pushed restock or price drop can correct
export type PricedProduct = {
    _id:string;
    price:number;
    discount?:number;
    stock?:number;
}

export type NotificationProduct = {
    _id:string;
    title:string;
    images:string[];
    price:number;
    discount?:number;
    stock:number;
}

// one shopper's own feed , restock is sent when a wishlist product is back in stock
export type ShopperNotification = {
    _id:string;
    type:string;
    message:string;
    product?:NotificationProduct | null;         // null once the product is deleted
    order?:string;                               // an order or return update points at the order
    read:boolean;
    createdAt:string;
}

export type ShopperNotificationListResponse = {
    data:ShopperNotification[];
    total:number;
    unread:number;
    hasMore:boolean;
}

export type ShopperNotificationState = {
    items:ShopperNotification[];         // the notifications tab on /user
    unread:number;                       // the header badge
    total:number;
    hasMore:boolean;
    loading:boolean;
    error:string;
    reconnects:number;                   // goes up when the stream comes back after a drop , pages reload what they may have missed
}

// ---- thunk arguments and the slices added with them

// one product with everything its page shows , reviews and tags included
export type ProductWithDetails = Product & ProductExtra

// what the special page lists , a search when the category has no products
export type ProductListResult = {
    items:Product[];
    isSearch:boolean;
}

export type ProductDetailState = {
    item:ProductWithDetails | null;
    loading:boolean;
    error:string;
    latestRequestId:string;              // only this request's answer is kept
    boughtTogether:Product[];
    relatedFor:Product[];                // the product page , cart and checkout suggestions
}

// a delete , a cancel or a default , anything that only needs the row's id
export type ItemQuery = {
    id:string;
    token:string;
}

export type ReorderQuery = {
    items:OrderItem[];
    token:string;
}

export type ReorderResult = {
    added:number;
    skipped:number;
}

export type CartQuantityQuery = {
    productId:string;
    quantity:number;                     // below 1 removes the product from the cart
    token:string;
}

// id '' saves a new one , any other id updates that one
export type SaveAddressQuery = {
    id:string;
    body:SavedAddressBody;
    token:string;
}

export type OrderStatusQuery = {
    id:string;
    status:OrderStatus;
    cancelReason?:CancelReason;
    courier?:string;
    trackingNumber?:string;
    token:string;
}

export type PlaceOrderQuery = {
    body:OrderBody;
    token:string;
}

// a refused promo code is dropped , any other refusal keeps it
export type PlaceOrderError = {
    message:string;
    isPromoRefused:boolean;
}

export type PromoCheckQuery = {
    body:PromoCheckBody;
    token:string;
    isRecheck?:boolean;                  // the items changed , a refused code is dropped with a toast
}

export type SavePromoQuery = {
    id:string;
    body:PromoBody;
    token:string;
}

// a taken code shows under the code box , any other refusal is a toast
export type PromoSaveError = {
    message:string;
    isTaken:boolean;
}

export type SendReviewQuery = {
    body:ReviewBody;
    files:File[];                        // optional photos , uploaded before the review is sent
    token:string;
}

export type ReviewStatusQuery = {
    id:string;
    status:ReviewStatus;
    token:string;
}

export type ReviewsStatusQuery = {
    ids:string[];
    status:ReviewStatus;
    token:string;
}

// the body holds the urls kept from before , a picked file is uploaded and replaces its url
export type SaveCategoryQuery = {
    id:string;
    body:CategoryBody;
    imageFile:File | null;
    coverFile:File | null;
    token:string;
}

// body holds the saved urls , a picked file is uploaded and its url replaces the one in body
export type SaveBannerQuery = {
    id:string;
    body:BannerBody;
    files:BannerFiles;
    token:string;
}

// body.images holds the kept urls , the new files are uploaded and added after them
export type SaveProductQuery = {
    id:string;
    body:ProductBody;
    files:File[];
    token:string;
}

export type UsernameQuery = {
    name:string;
    token:string;
}

export type PasswordQuery = {
    body:MyPasswordBody;
    token:string;
}

// the same password or a wrong current password shows under its box , any other refusal is a toast
export type PasswordSaveError = {
    message:string;
    isSamePassword:boolean;
    isWrongCurrent:boolean;
}

// what the dashboard needs from the user list
export type UserSummary = {
    createdAt:string;
}

export type UserCounts = {
    total:number;
    newThisWeek:number;
}

export type DashboardState = {
    userCount:number;
    newUserCount:number;                 // accounts made in the last 7 days
    todayStats:TodayStats | null;        // null while loading
    error:string;
    statsError:string;
}

// one form field : label with the star , the box and its error line
export type InputProps = {
    label?:string;                       // a search box has none
    labelEnd?:ReactNode;                 // sits at the right end of the label row , like a forgot password link
    name?:string;                        // a file field has none , its file is sent by the save thunk
    id?:string;                          // defaults to name
    type?:string;
    placeholder?:string;
    defaultValue?:string | number;
    value?:string;                       // only for a field the page keeps in state
    accept?:string;                      // only for a file field
    isMultiple?:boolean;
    isDisabled?:boolean;
    icon?:string;                        // a font awesome icon inside the box , like fa-phone
    prefix?:string;                      // fixed text at the start of the box , like +91
    variant?:string;                     // extra classes on the field
    labelVariant?:string;                // the label's text class , eyebrow by default
    note?:React.ReactNode;               // a hint or counter under the error
    inputMode?:'text' | 'numeric' | 'decimal' | 'tel' | 'email';
    autoComplete?:string;
    maxLength?:number;
    min?:number;
    max?:number;
    step?:number;
    rows?:number;                        // only for a textarea
    isRequired?:boolean;
    isTextarea?:boolean;
    error?:string;
    errorVariant?:string;                // extra classes on the error
    onChange?:(field:HTMLInputElement | HTMLTextAreaElement)=>void;
    onKeyDown?:(event:React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>)=>void;      // a list under the box , like arrows and escape
    onFocus?:()=>void;
    children?:React.ReactNode;           // a button inside the box , like show / hide
}

// a day picked in the calendar field , the value is yyyy-mm-dd , an empty text means no day
export type ColorInputProps = {
    label:string;
    name:string;                         // the form reads the hex from this name
    defaultValue:string;                 // #000000
    isRequired?:boolean;
    error?:string;
    note?:React.ReactNode;
    onChange:()=>void;                   // clears the field's error
}

export type DateInputProps = {
    label:string;
    name:string;
    value:string;
    isRequired?:boolean;
    isMonthYear?:boolean;              // a card expiry , picks a month and year , the value is MM/YY
    icon?:string;
    error?:string;
    onChange:(value:string)=>void;
}

export type PasswordInputProps = {
    label:string;
    labelEnd?:ReactNode;
    note?:ReactNode;                     // the password rules , shown before the shopper types
    name:string;
    placeholder?:string;
    autoComplete?:string;                // new-password on a field that sets a password , so the browser does not fill the saved one
    isRequired?:boolean;
    error?:string;
    onChange?:()=>void;
}

// label and icon cover most buttons , children is for anything else inside (an image , a badge)
export type ButtonProps = {
    label?:string;
    icon?:string;                        // font awesome classes , drawn before the label
    variant?:string;                     // the index.css look : btn , btn-outline , btn-icon ...
    className?:string;                   // layout only : gap , margin , width
    type?:'button' | 'submit';
    form?:string;                        // the id of a form the button sends from outside it , like the pinned checkout bar
    title?:string;                       // needed on icon-only buttons
    isDisabled?:boolean;
    tabIndex?:number;
    aos?:string;
    aosOffset?:number;
    aosDuration?:number;
    onClick?:(event:React.MouseEvent<HTMLButtonElement>)=>void;
    onMouseDown?:(event:React.MouseEvent<HTMLButtonElement>)=>void;
    onMouseMove?:()=>void;
    children?:React.ReactNode;
}

// start is the index of the first row on this page , shown is how many rows it has
export type PaginationProps = {
    currentPage:number;
    totalPages:number;
    start:number;
    shown:number;
    total:number;
    onPage:(page:number)=>void;
}

export type PromoCodeProps = {
    items:Cart[];                        // what the code is checked against
    isBuyNow?:boolean;                   // buy now checks the one product , not the cart
    variant?:string;                     // promo-box-line on the white checkout card
}

export type CartItemProps = {
    productId:string;
    image:string;
    title:string;
    price:number;
    quantity:number;
    stock:number;
    isSaving:boolean;                    // this row is being changed , its buttons wait
    onAdd:()=>void;
    onMinus:()=>void;
    onRemove:()=>void;
}

export type EmptyStateProps = {
    alt:string;
    title:string;
    text:string;
    label:string;
    to:string;
}

// where the login and register forms send the user after success
export type AuthFormProps = {
    from:string;
}

// checkout steps : each step moves the page on with setPage
export type CheckoutStepProps = {
    setPage:(page:string)=>void;
}

export type AddressStepProps = CheckoutStepProps & {
    address:AddressDefaults | null;
    setAddress:(address:AddressDefaults)=>void;
    delivery:DeliveryOption;
    orderItems:Cart[] | null;
}

export type ShippingStepProps = CheckoutStepProps & {
    address:AddressDefaults | null;
    delivery:DeliveryOption;
    setDelivery:(delivery:DeliveryOption)=>void;
    orderItems:Cart[] | null;
}

export type PaymentStepProps = CheckoutStepProps & {
    address:AddressDefaults | null;
    delivery:DeliveryOption;
    isBuyNow:boolean;
    orderItems:Cart[] | null;
    setOrderItems:(items:Cart[])=>void;
}

export type PaymentMethodsProps = {
    useMethod:PaymentMethod;
    onMethod:(value:string)=>void;
    cardErrors:CardErrors;
    onCardChange:(field:CardField)=>void;
    upiError:string;
    onUpiChange:()=>void;
    total:number;
    codLimit:number;                     // cash on delivery is off above this total , 0 means no limit
}

// the total beside the step's buttons , children are the buttons
export type CheckoutBarProps = {
    total:number | null;                 // null until the order is loaded
    children:React.ReactNode;
}

// product page sections , item is the product from the list or the fetched one
export type ProductOverviewProps = {
    item:Product;
    productExtra:ProductExtra;
    quantity:number;                     // kept by the page , the phone buy bar adds the same amount
    onQuantity:(quantity:number)=>void;
    onShowReviews:()=>void;              // the rating opens the reviews tab and scrolls to it
}

export type ProductDetailsProps = {
    item:Product;
    productExtra:ProductExtra;
    activeTab:DetailTab;
    onTab:(tab:DetailTab)=>void;
    detailsRef:React.RefObject<HTMLElement | null>;
}

// the bar that keeps the price and add to cart on screen on phones
export type BuyBarProps = {
    item:Product;
    productExtra:ProductExtra;
    quantity:number;
}

// the four tabs under the product overview
export type DetailTab = 'description' | 'info' | 'returns' | 'reviews';

export type DetailTabItem = {
    tab:DetailTab;
    label:string;
    shortLabel:string;                   // shown below 768px , so the four tabs fit one line
}

export type ReturnFaq = {
    question:string;
    answer:string;
}

export type ProductReviewsProps = {
    item:Product;
    productExtra:ProductExtra;
}

export type BoughtTogetherProps = {
    id:string;
}

export type RelatedForItemsProps = {
    ids:string[];                        // the products on the page , in the cart or the order , they are left out
    className?:string;                   // extra spacing for the page it sits on
}

// home sections , the refs let the page scroll to a section from a header link
export type HeroBannerProps = {
    homeRef:React.RefObject<HTMLElement | null>;
}

export type SpawnTextProps = {
    text:string;
    start:number;                        // how many letters came before , sets the first delay
}

export type ProductListingProps = {
    exploreRef:React.RefObject<HTMLElement | null>;
    onLoaded:()=>void;                   // the first product load is done , the page can scroll to a hash
}

export type TrendingProps = {
    trendingRef:React.RefObject<HTMLElement | null>;
}

export type TrendingCardProps = {
    eyebrow:string;
    title:string;
    image:string;
    alt:string;
    tone:number;                         // 1 to 6 , picks the trending-tone-N background
    to:string;                           // where SHOP NOW goes
    isOpen:boolean;
    onOpen:()=>void;
}

export type ProductThumbProps = {
    src:string | undefined;
    alt:string;
    className:string;                    // the size and shape , the plain tile takes the same
}

export type OrderItemCardProps = {
    item:OrderItem;
}

export type OrderDetailRow = {
    label:string;
    value:string;
    icon:string;                         // icon classes drawn before the value , '' for none
}

export type OrderDetailsCardProps = {
    order:Order;
}

export type OrderHistoryCardProps = {
    order:Order;
    isActive:boolean;
    onSelect:()=>void;
}

export type OrderStatusOption = {
    label:string;
    icon:string;                         // a bootstrap icon class
    tone:string;                         // the index.css class that colors the status
}

// a courier whose name the admin types , and its tracking page
export type CourierLink = {
    name:string;                         // lower case , matched inside what the admin typed
    url:string;                          // {number} is replaced by the tracking number
}

// which sheet the print window shows
export type PrintKind = 'invoice' | 'slip'

export type PrintSheet = {
    order:Order;
    kind:PrintKind;
}

export type InvoiceModalProps = {
    order:Order;
    kind:PrintKind;
    onClose:()=>void;
}

// one help page , about , contact , shipping , returns , privacy or terms
export type HelpPage = {
    slug:string;
    title:string;
    intro:string;
    sections:{heading:string , text:string}[];
}

// what the help pages read from Settings
export type HelpPageValues = {
    freeDeliveryFrom:number | null;
    deliveryFee:number;
    codLimit:number;
    contactPhone:string;
    contactEmail:string;
    contactAddress:string;
    returnWindowDays:number;
}

export type NeedHelpProps = {
    order:Order;
}

export type OrderStatusOptions = {
    placed:OrderStatusOption;
    packed:OrderStatusOption;
    shipped:OrderStatusOption;
    out_for_delivery:OrderStatusOption;
    delivered:OrderStatusOption;
    cancelled:OrderStatusOption;
}

export type PromoFormProps = {
    promo:Promo | null;                  // null = a new promo code
    onCancel:()=>void;
}

// the special page filters , read from the url
export type ProductFilters = {
    search:string;
    brands:string[];
    minPrice:number | null;
    maxPrice:number | null;
    minRating:number | null;
    half:string | null;                  // 'first' = best selling , 'second' = new arrival
}

export type SpecialFiltersProps = {
    products:Product[];
    isFilterOpen:boolean;                // on phones the panel folds behind a button
}

// the account page , one panel shows at a time
export type UserTab = 'dashboard' | 'orders' | 'wishlist' | 'notification' | 'addresses' | 'profile'

export type AccountTab = {
    tab:UserTab;
    label:string;
    icon:string;
}

export type FooterLink = {
    label:string;
    to:string;
    isGuestOnly?:boolean;                // only shown to a shopper who is not signed in
}

export type FooterGroup = {
    title:string;
    links:FooterLink[];
}

export type UserSidebarProps = {
    active:UserTab;
    onSelect:(tab:UserTab)=>void;
    onLogout:()=>void;
}

export type UserDashboardProps = {
    onSelect:(tab:UserTab)=>void;
}

export type OrderRowProps = {
    order:Order;
}

export type NotificationRowProps = {
    note:ShopperNotification;
}

export type HomeSection = 'banner' | 'product-listing' | 'special-category';

// the wishlist turns the rating chip off , it covers the picture there
export type SpecialProductCardProps = Product & {
    aos?:string;
    isRating?:boolean;
    isWishlist?:boolean;                 // the account wishlist : says sold out , labels the heart remove and keeps the full button label
}

// a testimonial as the server sends it , the name comes from the logged in user
export type AdminTestimonial = {
    _id:string;
    name:string;
    location:string;
    rating:number;
    comment:string;
    status:ReviewStatus;                 // a new testimonial is pending until the admin approves it
    createdAt:string;
    updatedAt:string;
}

export type TestimonialCardProps = {
    testimonial:AdminTestimonial;
}

export type TestimonialState = {
    items:AdminTestimonial[];            // the approved ones the home page shows
    loading:boolean;
    error:string;
    all:AdminTestimonial[];              // every status , for the admin page
    allLoading:boolean;
    allError:string;
    savingId:string;                     // the testimonial whose status is being saved
}

export type TestimonialStatusQuery = {
    id:string;
    status:ReviewStatus;
    token:string;
}

export type TestimonialDecision = {
    testimonial:AdminTestimonial;
    status:ReviewStatus;
}

// the stars a shopper gave the shipping of one delivered order
export type ShippingExperience = {
    order:string;                        // the order id
    rating:number;
}

export type ShippingExperienceBody = {
    orderId:string;
    rating:number;
}

export type ShippingExperienceQuery = {
    body:ShippingExperienceBody;
    token:string;
}

export type ShippingExperienceState = {
    items:ShippingExperience[];          // the orders this shopper already rated
    savingId:string;                     // the order whose rating is being saved
}

export type ShippingExperienceCardProps = {
    orderId:string;
}

// a face in the testimonial window , a face is its rating from 1 to 5
export type RatingMood = {
    value:number;
    emoji:string;
    label:string;
}

export type TestimonialBody = {
    location:string;
    rating:number;
    comment:string;
}

export type TestimonialQuery = {
    body:TestimonialBody;
    token:string;
}

// the server says if the testimonial window may open , not inside the 30 days after the last testimonial and not after don't ask me again
export type TestimonialEligibility = {
    canAsk:boolean;
    nextDate:string | null;
}

export type TestimonialModalProps = {
    initialRating:number;                // the star the shopper clicked
    onClose:()=>void;                    // answer later
    onDismiss:()=>void;                  // don't ask me again
    onSent:()=>void;                     // the testimonial was saved
}

// why a shopper sends an item back , the server accepts only these
export type ReturnReason = 'damaged' | 'wrong_item' | 'not_as_described' | 'size_fit' | 'changed_mind' | 'other'

export type ReturnStatus = 'requested' | 'approved' | 'rejected' | 'received' | 'refunded' | 'cancelled'

// title , image and price are copied from the order
export type ReturnItem = {
    product:string;
    title:string;
    image:string;
    price:number;
    quantity:number;
}

// the shopper's own request
export type ReturnRequest = {
    _id:string;
    user:string;
    order:string;                        // the order id
    orderNumber?:number | null;          // the order's short number , SUP-10001 , none on orders from before numbers
    items:ReturnItem[];
    reason:ReturnReason;
    note:string;
    status:ReturnStatus;
    adminNote:string;                    // always set on a rejection
    pickupDate?:string;                  // yyyy-mm-dd , set on approval when a courier picks up , empty means the shopper sends the items
    fullOrder:boolean;
    refundAmount:number;                 // worked out by the server
    restock:boolean;
    refundedAt?:string;
    createdAt:string;
    updatedAt:string;
}

// the admin list also carries the shopper's name and email
export type AdminReturnRequest = {
    _id:string;
    user:{_id:string; name:string; email:string};
    order:string;
    orderNumber?:number | null;          // the order's short number
    items:ReturnItem[];
    reason:ReturnReason;
    note:string;
    status:ReturnStatus;
    adminNote:string;
    fullOrder:boolean;
    refundAmount:number;
    restock:boolean;
    refundedAt?:string;
    createdAt:string;
    updatedAt:string;
}

// one line of the order with how many units can still go back
export type ReturnEligibilityItem = {
    product:string;
    title:string;
    image:string;
    price:number;
    bought:number;
    returned:number;                     // units already inside a live return
    available:number;
}

export type ReturnEligibility = {
    order:string;                        // added by the thunk , tells which order this answer is for
    eligible:boolean;
    reason:string | null;                // why not , when not eligible
    deadline:string;                     // the last day a return can be asked
    items:ReturnEligibilityItem[];
}

export type ReturnRequestBody = {
    orderId:string;
    items:{productId:string; quantity:number}[];
    reason:ReturnReason;
    note?:string;
}

export type ReturnRequestQuery = {
    body:ReturnRequestBody;
    token:string;
}

export type ReturnCancelQuery = {
    id:string;
    token:string;
}

export type ReturnEligibilityQuery = {
    orderId:string;
    token:string;
}

// an admin step , a rejection needs the note and received may put the items back in stock
export type ReturnStatusBody = {
    status:'approved' | 'rejected' | 'received' | 'refunded';
    // pickupDate is only read on approval
    adminNote?:string;
    restock?:boolean;
    pickupDate?:string;
}

export type ReturnStatusQuery = {
    id:string;
    body:ReturnStatusBody;
    token:string;
}

export type ReturnRequestState = {
    items:ReturnRequest[];               // this shopper's requests , newest first
    eligibility:ReturnEligibility | null;
    eligibilityLoading:boolean;
    all:AdminReturnRequest[];            // every request , for the admin page
    allLoading:boolean;
    allError:string;
    savingId:string;                     // the request or order being saved
}

// a reason in the return window's dropdown
export type ReturnReasonOption = {
    value:ReturnReason;
    label:string;
}

export type ReturnStatusOption = {
    label:string;
    tone:string;                         // the index.css class that colors the status pill
    band:string;                         // the index.css class that tints the card's header band
}

export type ReturnStatusOptions = {
    requested:ReturnStatusOption;
    approved:ReturnStatusOption;
    rejected:ReturnStatusOption;
    received:ReturnStatusOption;
    refunded:ReturnStatusOption;
    cancelled:ReturnStatusOption;
}

// the units picked for each product id , a product not picked is not in it
export type ReturnPicks = {[product:string]:number}

// what the return window shows before sending , the server works out the real amount
export type ReturnEstimate = {
    lines:number;                        // price times quantity of the picked units
    share:number;                        // their part of the promo and points discount
    fee:number;                          // the delivery fee , only on a full return the shop caused
    refund:number;
}

export type ReturnValues = {
    items:number;                        // how many units are picked
    reason:string;
    note?:string;
}

export type ReturnModalProps = {
    order:Order;
    onClose:()=>void;
}

export type ReturnRequestCardProps = {
    request:ReturnRequest;
    deliveryFee:number;                  // the order's fee , a full return the shop caused gets it back
    isSaving:boolean;
    onCancel:()=>void;
}

// approve and mark refunded ask first with the confirm window
export type ReturnDecision = {
    request:AdminReturnRequest;
    status:'approved' | 'refunded';
}

// reject asks for a note , received asks about the stock
export type ReturnActionModalProps = {
    request:AdminReturnRequest;
    onClose:()=>void;
}

// how one kind of admin notification looks and where its View goes
export type NotificationTypeOption = {
    icon:string;                         // font awesome name
    badge:string;                        // the index.css badge class
    label:string;
    to:string;
}

export type NotificationTypeOptions = {
    order:NotificationTypeOption;
    review:NotificationTypeOption;
    return:NotificationTypeOption;
}

// the statuses a return can move to from each status , the server allows only these
export type ReturnNextSteps = {
    requested:ReturnStatus[];
    approved:ReturnStatus[];
    rejected:ReturnStatus[];
    received:ReturnStatus[];
    refunded:ReturnStatus[];
    cancelled:ReturnStatus[];
}

// the first and the last day an order to this pin code would arrive , worked out by the server from the pin code alone
export type DeliveryEstimate = {
    pincode:string;
    earliest:string;
    latest:string;
}

export type DeliveryEstimateState = {
    estimate:DeliveryEstimate | null;
    loading:boolean;
    error:string;
}

// what the server knows about a pin code , the address form fills the city and the state from it
export type PincodeInfo = {
    pincode:string;
    district:string;
    state:string;
}

// a tracking number with a button that copies it , for courier pages that can't take the number in their address
export type CopyNumberProps = {
    number:string;
}

// why the login page asks , by the page the shopper was going to
export type LoginReason = {
    path:string;                         // the start of the address they were sent from
    text:string;
}
