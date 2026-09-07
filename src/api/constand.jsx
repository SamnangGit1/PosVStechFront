const base_url = "http://localhost:8080";

const ApiConstants = {
  baseurl: base_url,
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