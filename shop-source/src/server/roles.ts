// Which actions each kind of person may run. Shared by the server (to enforce) and the browser (to pick the right login).
export const CUSTOMER_ONLY = new Set(['updateProfile', 'changePassword', 'placeOrder', 'requestTopUp', 'submitReview', 'submitProof', 'addCustomerReply'])
export const BOTH = new Set(['setOrderStatus'])
export const PUBLIC = new Set(['signup', 'verifyLogin'])
