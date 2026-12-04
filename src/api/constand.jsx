const defaultApiBaseUrl = `${window.location.protocol}//${window.location.hostname}:8080`;
const base_url = (import.meta.env.VITE_API_BASE_URL || defaultApiBaseUrl).replace(/\/+$/, '');

const ApiConstants = {
  baseurl: base_url,
  apiurl: `${base_url}/api`,
  categoryurl: "/api/Category",
  brandurl: "/api/Brand",
  producturl: "/api/Product",
  customerurl: "/api/Customer",
  saleurl: "/api/Sale",
  saleDetailsurl: "/api/SaleDetail",
  vendorurl: "/api/Vendor",
  staffurl: "/api/Staff",
  purchaseurl: "/api/Purchase",
  purchaseDetailsurl: "/api/PurchaseDetail",
  userurl: "/api/User",
  userpermissionurl: "/api/UserPermission",
  listPromotionUrl: '/api/Promotion/list-promotions',
  listBrandUrl: '/api/Promotion/promotion-brand',
  listCategoryUrl: '/api/Promotion/promotion-category',
  promotionCategory: '/api/Promotion/promotion-category',
  promotionBrand: '/api/Promotion/promotion-brand',
  brandNoPromotion: '/api/Promotion/Brand-no-promotion',
  categoryNoPromotion: '/api/Promotion/categories-no-promotion',
  detailItem: '/api/Promotion/items-with-promotion/{itemId}',
  imageUrlPath: '/Images/',

  getFullUrl: (endpoint) => `${base_url}${endpoint}`,
  getImageUrl: (imageName) => `${base_url}${ApiConstants.imageUrlPath}${imageName}`,

};

export default ApiConstants;