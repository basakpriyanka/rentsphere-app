export const PROPERTY_TYPES = ['Apartment','House','Studio','Sublet','Room'];
export const FURNISHING = ['Unfurnished','Semi-furnished','Furnished'];
export const FACILITIES = ['Lift','Parking','Generator','Gas line','24/7 water','Security guard','CCTV','Balcony','Rooftop','Air conditioning','Wi-Fi ready'];
export const CITIES = ['Dhaka','Chattogram','Sylhet','Rajshahi','Khulna','Mymensingh','Barishal','Rangpur'];
export const CATEGORIES = ['Plumbing','Electrical','Water supply','Structural damage','Other'];
export const METHODS = ['bKash','Nagad','Bank transfer','Cash'];
export const PHONE_RULE = { required: 'Phone number is required', pattern: { value: /^(\+?88)?01[3-9]\d{8}$/, message: 'Enter a Bangladeshi mobile number, e.g. 01712345678' } };
export const DEFAULT_TERMS = `1. Rent is payable in advance by the 7th day of each month.
2. The security deposit is refundable at the end of the tenancy after deducting unpaid rent, unpaid utility bills and the cost of damage beyond normal wear and tear.
3. Gas, electricity, water and service charges are paid by the Tenant unless agreed otherwise in writing.
4. The Tenant shall use the property for residential purposes only and shall not sublet it without the Owner's written consent.
5. The Tenant shall keep the property in good condition and report defects promptly.
6. The Owner is responsible for major structural repairs.
7. Either party may end this agreement by giving two months' written notice.
8. No structural alteration may be made without the Owner's written consent.`;
