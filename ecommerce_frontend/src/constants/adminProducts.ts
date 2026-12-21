export const ADMIN_PRODUCT_PAGE_SIZE = 8;
// the search waits until typing stops , so each key press is not a request
export const ADMIN_SEARCH_DELAY_MS = 400;

// the longest csv the server reads , about 200 products
export const IMPORT_MAX_LENGTH = 90000;
// the empty template with the column names , served from public/templates
export const IMPORT_TEMPLATE_PATH = '/templates/supple-products-template.csv';
