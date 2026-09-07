import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const translations = {
  en: {
    // Sidebar / Nav
    mainMenu: 'Main Menu', sales: 'Sales', system: 'System', dashboard: 'Dashboard', brands: 'Brands',
    categories: 'Categories', customers: 'Customers', products: 'Products', promotions: 'Promotions',
    purchases: 'Purchases', staffs: 'Staffs', users: 'Users', vendors: 'Vendors', reports: 'Reports',
    settings: 'Settings', language: 'Language', english: 'English', khmer: 'Khmer', logout: 'Logout',
    profile: 'Profile', administrator: 'Administrator', staff: 'Staff', search: 'Search anything...',
    // Common actions
    add: 'Add', update: 'Update', edit: 'Edit', delete: 'Delete', save: 'Save', cancel: 'Cancel',
    close: 'Close', view: 'View', confirm: 'Confirm', loading: 'Loading...', saving: 'Saving...',
    // Permissions
    clearAll: 'Clear All', savePermissions: 'Save Permissions', selectedUser: 'Selected User',
    grantedPermissions: 'Granted Permissions', noUserSelected: 'No User Selected',
    // App
    managementSystem: 'Management System', systemVersion: 'System Version',
    // Vendor
    vendorManagement: 'Vendor Management', vendorSubtitle: 'Manage your suppliers and contact info.',
    vendorName: 'Vendor Name', companyName: 'Company Name', contactNumber: 'Contact Number',
    email: 'Email', address: 'Address', status: 'Status', active: 'Active', inactive: 'Inactive',
    addVendor: 'Add Vendor', editVendor: 'Edit Vendor', viewVendor: 'View Vendor',
    searchVendors: 'Search vendors...', noVendorsFound: 'No vendors found',
    // Staff
    staffManagement: 'Staff Management', staffSubtitle: 'Manage your team members.',
    staffName: 'Staff Name', phone: 'Phone', position: 'Position', gender: 'Gender',
    addStaff: 'Add Staff', editStaff: 'Edit Staff',
    searchStaff: 'Search staff...', noStaffFound: 'No staff found',
    // Purchase
    purchaseManagement: 'Purchase Management', purchaseSubtitle: 'Track all incoming stock.',
    product: 'Product', quantity: 'Quantity', unitPrice: 'Unit Price', totalAmount: 'Total Amount',
    purchaseDate: 'Purchase Date', vendor: 'Vendor', addPurchase: 'Add Purchase',
    searchPurchases: 'Search purchases...', noPurchasesFound: 'No purchases found',
    // User Permissions
    createUserAccount: 'Create User Account', editUserPermissions: 'Edit User & Permissions',
    selectStaff: 'Select Staff', userId: 'User ID', username: 'Username', password: 'Password',
    setUpPermissions: 'Set up permissions', updateUser: 'Update User',
    // Table
    showing: 'Showing', of: 'of', actions: 'Actions', image: 'Image', name: 'Name',
  },
  km: {
    // Sidebar / Nav
    mainMenu: 'ម៉ឺនុយមេ', sales: 'ការលក់', system: 'ប្រព័ន្ធ', dashboard: 'ផ្ទាំងគ្រប់គ្រង', brands: 'ម៉ាក',
    categories: 'ប្រភេទ', customers: 'អតិថិជន', products: 'ផលិតផល', promotions: 'ប្រូម៉ូសិន',
    purchases: 'ការទិញ', staffs: 'បុគ្គលិក', users: 'អ្នកប្រើប្រាស់', vendors: 'អ្នកផ្គត់ផ្គង់', reports: 'របាយការណ៍',
    settings: 'ការកំណត់', language: 'ភាសា', english: 'អង់គ្លេស', khmer: 'ខ្មែរ', logout: 'ចាកចេញ',
    profile: 'ប្រវត្តិរូប', administrator: 'អ្នកគ្រប់គ្រង', staff: 'បុគ្គលិក', search: 'ស្វែងរក...',
    // Common actions
    add: 'បន្ថែម', update: 'ធ្វើបច្ចុប្បន្នភាព', edit: 'កែសម្រួល', delete: 'លុប', save: 'រក្សាទុក', cancel: 'បោះបង់',
    close: 'បិទ', view: 'មើល', confirm: 'បញ្ជាក់', loading: 'កំពុងផ្ទុក...', saving: 'កំពុងរក្សា...',
    // Permissions
    clearAll: 'សម្អាតទាំងអស់', savePermissions: 'រក្សាទុកសិទ្ធិ', selectedUser: 'អ្នកប្រើប្រាស់ដែលបានជ្រើស',
    grantedPermissions: 'សិទ្ធិដែលបានផ្តល់', noUserSelected: 'មិនបានជ្រើសអ្នកប្រើប្រាស់',
    // App
    managementSystem: 'ប្រព័ន្ធគ្រប់គ្រង', systemVersion: 'កំណែប្រព័ន្ធ',
    // Vendor
    vendorManagement: 'គ្រប់គ្រងអ្នកផ្គត់ផ្គង់', vendorSubtitle: 'គ្រប់គ្រងអ្នកផ្គត់ផ្គង់និងព័ត៌មានទំនាក់ទំនង។',
    vendorName: 'ឈ្មោះអ្នកផ្គត់ផ្គង់', companyName: 'ឈ្មោះក្រុមហ៊ុន', contactNumber: 'លេខទំនាក់ទំនង',
    email: 'អ៊ីមែល', address: 'អាសយដ្ឋាន', status: 'ស្ថានភាព', active: 'សកម្ម', inactive: 'អសកម្ម',
    addVendor: 'បន្ថែមអ្នកផ្គត់ផ្គង់', editVendor: 'កែអ្នកផ្គត់ផ្គង់', viewVendor: 'មើលអ្នកផ្គត់ផ្គង់',
    searchVendors: 'ស្វែងរកអ្នកផ្គត់ផ្គង់...', noVendorsFound: 'រកមិនឃើញអ្នកផ្គត់ផ្គង់',
    // Staff
    staffManagement: 'គ្រប់គ្រងបុគ្គលិក', staffSubtitle: 'គ្រប់គ្រងសមាជិកក្រុម។',
    staffName: 'ឈ្មោះបុគ្គលិក', phone: 'ទូរសព្ទ', position: 'តំណែង', gender: 'ភេទ',
    addStaff: 'បន្ថែមបុគ្គលិក', editStaff: 'កែបុគ្គលិក',
    searchStaff: 'ស្វែងរកបុគ្គលិក...', noStaffFound: 'រកមិនឃើញបុគ្គលិក',
    // Purchase
    purchaseManagement: 'គ្រប់គ្រងការទិញ', purchaseSubtitle: 'តាមដានស្តុកចូលទាំងអស់។',
    product: 'ផលិតផល', quantity: 'បរិមាណ', unitPrice: 'តម្លៃក្នុងមួយឯកតា', totalAmount: 'ចំនួនសរុប',
    purchaseDate: 'កាលបរិច្ឆេទទិញ', vendor: 'អ្នកផ្គត់ផ្គង់', addPurchase: 'បន្ថែមការទិញ',
    searchPurchases: 'ស្វែងរកការទិញ...', noPurchasesFound: 'រកមិនឃើញការទិញ',
    // User Permissions
    createUserAccount: 'បង្កើតគណនីអ្នកប្រើ', editUserPermissions: 'កែអ្នកប្រើ និងសិទ្ធិ',
    selectStaff: 'ជ្រើសបុគ្គលិក', userId: 'លេខអ្នកប្រើ', username: 'ឈ្មោះអ្នកប្រើ', password: 'ពាក្យសម្ងាត់',
    setUpPermissions: 'កំណត់សិទ្ធិ', updateUser: 'ធ្វើបច្ចុប្បន្នភាពអ្នកប្រើ',
    // Table
    showing: 'បង្ហាញ', of: 'នៃ', actions: 'សកម្មភាព', image: 'រូបភាព', name: 'ឈ្មោះ',
  }
};

// Labels used by the inventory pages.  Keeping these separate avoids changing
// product, brand, and category data; only the UI labels are translated.
const inventoryTranslations = {
  en: {
    brandManagement: 'Brand Management', categoryManagement: 'Category Management', productManagement: 'Product Management',
    brandName: 'Brand Name', categoryName: 'Category Name', productName: 'Product Name', description: 'Description',
    addBrand: 'Add Brand', addCategory: 'Add Category', addProduct: 'Add Product', editBrand: 'Edit Brand', editCategory: 'Edit Category', editProduct: 'Edit Product',
    searchBrands: 'Search brands...', searchCategories: 'Search categories...', searchProducts: 'Search products...',
    createBrand: 'Create Brand', createCategory: 'Create Category', updateBrand: 'Update Brand', updateCategory: 'Update Category',
    category: 'Category', brand: 'Brand', stock: 'Stock', retail: 'Retail', wholesale: 'Wholesale', noData: 'No records found',
    imageTooLarge: 'Image size must be less than 5 MB.', invalidImage: 'Please select a valid image file.', operationFailed: 'Operation failed.',
    brandAdded: 'Brand added successfully.', brandUpdated: 'Brand updated successfully.', categoryAdded: 'Category added successfully.', categoryUpdated: 'Category updated successfully.', productAdded: 'Product added successfully.', productUpdated: 'Product updated successfully.'
  },
  km: {
    mainMenu: 'ម៉ឺនុយមេ', sales: 'ការលក់', system: 'ប្រព័ន្ធ', dashboard: 'ផ្ទាំងគ្រប់គ្រង', brands: 'ម៉ាក', categories: 'ប្រភេទ', customers: 'អតិថិជន', products: 'ផលិតផល', promotions: 'ប្រូម៉ូសិន', purchases: 'ការទិញ', staffs: 'បុគ្គលិក', users: 'អ្នកប្រើប្រាស់', vendors: 'អ្នកផ្គត់ផ្គង់', reports: 'របាយការណ៍', settings: 'ការកំណត់', logout: 'ចាកចេញ', managementSystem: 'ប្រព័ន្ធគ្រប់គ្រង', systemVersion: 'កំណែប្រព័ន្ធ', language: 'ភាសា', search: 'ស្វែងរក...', profile: 'ប្រវត្តិរូប',
    add: 'បន្ថែម', update: 'ធ្វើបច្ចុប្បន្នភាព', edit: 'កែសម្រួល', delete: 'លុប', save: 'រក្សាទុក', cancel: 'បោះបង់', close: 'បិទ', view: 'មើល', loading: 'កំពុងផ្ទុក...', saving: 'កំពុងរក្សាទុក...', image: 'រូបភាព', status: 'ស្ថានភាព', active: 'សកម្ម', inactive: 'អសកម្ម', actions: 'សកម្មភាព', showing: 'បង្ហាញ', of: 'នៃ',
    brandManagement: 'គ្រប់គ្រងម៉ាក', categoryManagement: 'គ្រប់គ្រងប្រភេទ', productManagement: 'គ្រប់គ្រងផលិតផល', brandName: 'ឈ្មោះម៉ាក', categoryName: 'ឈ្មោះប្រភេទ', productName: 'ឈ្មោះផលិតផល', description: 'ការពិពណ៌នា', addBrand: 'បន្ថែមម៉ាក', addCategory: 'បន្ថែមប្រភេទ', addProduct: 'បន្ថែមផលិតផល', editBrand: 'កែសម្រួលម៉ាក', editCategory: 'កែសម្រួលប្រភេទ', editProduct: 'កែសម្រួលផលិតផល', searchBrands: 'ស្វែងរកម៉ាក...', searchCategories: 'ស្វែងរកប្រភេទ...', searchProducts: 'ស្វែងរកផលិតផល...', createBrand: 'បង្កើតម៉ាក', createCategory: 'បង្កើតប្រភេទ', updateBrand: 'ធ្វើបច្ចុប្បន្នភាពម៉ាក', updateCategory: 'ធ្វើបច្ចុប្បន្នភាពប្រភេទ', category: 'ប្រភេទ', brand: 'ម៉ាក', stock: 'ស្តុក', retail: 'លក់រាយ', wholesale: 'លក់ដុំ', noData: 'មិនមានទិន្នន័យ', imageTooLarge: 'ទំហំរូបភាពត្រូវតែតិចជាង 5 MB។', invalidImage: 'សូមជ្រើសរើសឯកសាររូបភាពត្រឹមត្រូវ។', operationFailed: 'ប្រតិបត្តិការមិនបានជោគជ័យ។', brandAdded: 'បានបន្ថែមម៉ាកដោយជោគជ័យ។', brandUpdated: 'បានកែប្រែម៉ាកដោយជោគជ័យ។', categoryAdded: 'បានបន្ថែមប្រភេទដោយជោគជ័យ។', categoryUpdated: 'បានកែប្រែប្រភេទដោយជោគជ័យ។', productAdded: 'បានបន្ថែមផលិតផលដោយជោគជ័យ។', productUpdated: 'បានកែប្រែផលិតផលដោយជោគជ័យ។'
  }
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('language') || 'en');
  const changeLanguage = (nextLanguage) => {
    setLanguage(nextLanguage);
    localStorage.setItem('language', nextLanguage);
  };
  useEffect(() => {
    document.documentElement.lang = language === 'km' ? 'km' : 'en';
    document.documentElement.dataset.language = language;
  }, [language]);
  const value = useMemo(() => ({ language, setLanguage: changeLanguage, t: { ...translations[language], ...inventoryTranslations[language] } }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
