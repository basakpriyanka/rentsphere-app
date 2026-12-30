// DEMO DATA ONLY. All people, phone numbers and listings are fictitious.
import { DEFAULT_TERMS } from '../../utils/constants.js';
import { isoDay } from '../../utils/format.js';

export const DEMO_PASSWORD = 'Demo@1234';
const ago = (d) => new Date(Date.now() - d * 864e5).toISOString();

export function seed() {
  const user = (id, full_name, email, phone, role, days) => ({ id, full_name, email, phone, role, is_active: true, created_at: ago(days), password: DEMO_PASSWORD });
  const profiles = [
    user('admin', 'Mahmudul Hasan', 'admin@rentsphere.demo', '01700000001', 'admin', 200),
    user('o1', 'Rahim Uddin', 'owner@rentsphere.demo', '01700000002', 'owner', 170),
    user('o2', 'Nusrat Jahan', 'owner2@rentsphere.demo', '01700000003', 'owner', 140),
    user('t1', 'Tanvir Ahmed', 'tenant@rentsphere.demo', '01700000004', 'tenant', 120),
    user('t2', 'Farzana Akter', 'tenant2@rentsphere.demo', '01700000005', 'tenant', 60),
    user('t3', 'Sabbir Hossain', 'tenant3@rentsphere.demo', '01700000006', 'tenant', 25),
  ];
  // id, owner, title, type, city, area, address, rent, beds, baths, sqft, furnishing, facility indexes, availability, verification, description
  const F = ['Lift','Parking','Generator','Gas line','24/7 water','Security guard','CCTV','Balcony','Rooftop','Air conditioning','Wi-Fi ready'];
  const rows = [
    ['p1','o1','Lake-view flat near Dhanmondi 32','Apartment','Dhaka','Dhanmondi','House 14, Road 8/A',38000,3,3,1450,'Semi-furnished','0123457','available','verified','South-facing flat with a wide balcony, a short walk from Dhanmondi Lake, schools and hospitals. Separate servant room and fitted kitchen cabinets.'],
    ['p2','o1','Modern family apartment in Gulshan 2','Apartment','Dhaka','Gulshan','Plot 22, Road 63',85000,3,4,2200,'Furnished','012345679','available','verified','Fully furnished apartment on the seventh floor with split air conditioners, two lifts, full backup generator and round-the-clock security.'],
    ['p3','o2','Compact studio beside Banani 11','Studio','Dhaka','Banani','House 51, Road 11',22000,1,1,480,'Furnished','02469A','available','verified','A tidy studio for a working professional, with a bed, wardrobe, work desk and kitchenette. Restaurants and offices are on the doorstep.'],
    ['p4','o1','Three-bedroom flat in Uttara Sector 7','Apartment','Dhaka','Uttara','House 9, Road 18, Sector 7',32000,3,3,1350,'Unfurnished','0123457','rented','verified','Quiet residential block close to the metro rail and Sector 7 park. Good cross ventilation and reserved parking.'],
    ['p5','o2','Affordable 2-bed home in Mirpur 10','Apartment','Dhaka','Mirpur','Block C, Road 6, Mirpur 10',18000,2,2,850,'Unfurnished','3457','available','verified','Practical two-bedroom flat five minutes from Mirpur 10 metro station, ideal for a small family. Prepaid gas and electricity meters.'],
    ['p6','o2','Bachelor seat-friendly room, Mohammadpur','Room','Dhaka','Mohammadpur','Tajmahal Road, Block C',7500,1,1,180,'Semi-furnished','34A','available','verified','Single room in a shared flat for students or job holders, with a bed, table and wardrobe. Cook and Wi-Fi costs are shared.'],
    ['p7','o1','Spacious apartment in Bashundhara R/A','Apartment','Dhaka','Bashundhara','Block D, Road 5',28000,3,2,1250,'Unfurnished','012456','available','verified','Newly painted flat near North South University and IUB, inside a gated residential area with controlled entry.'],
    ['p8','o1','Hill-side flat in Khulshi','Apartment','Chattogram','Khulshi','Road 3, South Khulshi',30000,3,3,1500,'Semi-furnished','0124578','available','verified','Breezy apartment on a hill road with open views over the city. Covered parking and a shared rooftop garden.'],
    ['p9','o2','Two-bedroom flat at Nasirabad','Apartment','Chattogram','Nasirabad','Nasirabad Housing Society, Road 2',19500,2,2,950,'Unfurnished','3457','available','verified','Well-kept flat in a calm housing society near GEC Circle, with easy transport to Agrabad.'],
    ['p10','o2','Independent house in Uposhohor','House','Sylhet','Uposhohor','Block D, Road 12',35000,4,3,2400,'Semi-furnished','1234578','available','verified','A two-storey family house with a small front garden, car porch and prayer room in one of Sylhet’s planned neighbourhoods.'],
    ['p11','o1','Student sublet near Charpara','Sublet','Mymensingh','Charpara','Charpara Main Road',6500,1,1,220,'Semi-furnished','347A','available','verified','One room with attached bath sublet within a family flat, close to Mymensingh Medical College and public transport.'],
    ['p12','o1','Family flat at Kazihata','Apartment','Rajshahi','Kazihata','Greater Road, Kazihata',16000,3,2,1150,'Unfurnished','23457','available','verified','Bright corner flat in central Rajshahi with a large dining space and two balconies.'],
    ['p13','o2','Sonadanga 2-bed with rooftop','Apartment','Khulna','Sonadanga','Sonadanga R/A, Phase 2',13500,2,2,900,'Unfurnished','3478','available','verified','Comfortable flat in a residential block near Sonadanga bus terminal, with rooftop access for residents.'],
    ['p14','o2','New duplex at Boalia (awaiting review)','House','Rajshahi','Boalia','House 3, Boalia Para',27000,4,3,2100,'Unfurnished','13457','available','pending','Newly built duplex with parking and a courtyard. Submitted for verification by the platform administrator.'],
  ];
  const properties = rows.map((r, i) => ({ id: r[0], owner_id: r[1], title: r[2], property_type: r[3], city: r[4], area: r[5], address: r[6],
    monthly_rent: r[7], security_deposit: r[7] * 2, bedrooms: r[8], bathrooms: r[9], size_sqft: r[10], furnishing: r[11],
    facilities: [...r[12]].map((c) => F[parseInt(c, 16)]).filter(Boolean), availability: r[13], verification: r[14], description: r[15],
    available_from: isoDay(3 + (i % 5) * 6), is_archived: false, created_at: ago(40 - i * 2) }));
  const app = (id, property_id, tenant_id, full_name, phone, occupation, occupants, status, days) =>
    ({ id, property_id, tenant_id, full_name, phone, occupation, occupants, move_in_date: isoDay(20), message: 'I would like to rent this home. Please let me know the next step.', status, created_at: ago(days) });
  const rental_applications = [
    app('a1', 'p4', 't1', 'Tanvir Ahmed', '01700000004', 'Software engineer', 3, 'approved', 100),
    app('a2', 'p1', 't2', 'Farzana Akter', '01700000005', 'Bank officer', 4, 'pending', 2),
    app('a3', 'p8', 't3', 'Sabbir Hossain', '01700000006', 'Lecturer', 2, 'under_review', 4),
    app('a4', 'p5', 't1', 'Tanvir Ahmed', '01700000004', 'Software engineer', 2, 'rejected', 130),
    app('a5', 'p11', 't3', 'Sabbir Hossain', '01700000006', 'Lecturer', 1, 'approved', 3),
  ];
  const start = isoDay(-90).slice(0, 8) + '01';
  const rental_agreements = [{ id: 'g1', application_id: 'a1', property_id: 'p4', tenant_id: 't1', owner_id: 'o1', tenant_name: 'Tanvir Ahmed', owner_name: 'Rahim Uddin',
    property_address: 'House 9, Road 18, Sector 7, Uttara, Dhaka', monthly_rent: 32000, security_deposit: 64000, start_date: start,
    end_date: isoDay(275), terms: DEFAULT_TERMS, status: 'active', created_at: ago(92) }];
  const month = (back) => { const d = new Date(); return `${new Date(d.getFullYear(), d.getMonth() - back, 15).toISOString().slice(0, 7)}-01`; };
  const payment_records = [3, 2, 1].map((b, i) => ({ id: 'pay' + b, agreement_id: 'g1', tenant_id: 't1', owner_id: 'o1', period_month: month(b), amount: 32000,
    paid_on: month(b).slice(0, 8) + '05', method: ['bKash', 'Bank transfer', 'Nagad'][i], note: '', created_at: ago(b * 30) }));
  return {
    profiles, properties, property_images: [], rental_applications, rental_agreements, payment_records,
    favourites: [{ id: 'f1', tenant_id: 't1', property_id: 'p1' }, { id: 'f2', tenant_id: 't1', property_id: 'p8' }],
    visit_requests: [
      { id: 'v1', property_id: 'p1', tenant_id: 't2', preferred_date: isoDay(3), preferred_time: '16:00', message: 'Can I visit after office hours?', status: 'pending', created_at: ago(1) },
      { id: 'v2', property_id: 'p2', tenant_id: 't1', preferred_date: isoDay(5), preferred_time: '11:00', message: '', status: 'rescheduled', proposed_date: isoDay(6), proposed_time: '17:30', created_at: ago(3) },
    ],
    maintenance_requests: [{ id: 'm1', property_id: 'p4', tenant_id: 't1', category: 'Plumbing', description: 'The kitchen sink pipe is leaking under the cabinet.', priority: 'medium', status: 'in_progress', image_path: null, created_at: ago(5) }],
    notifications: [
      { id: 'n1', user_id: 'o1', title: 'New rental application', body: 'Farzana Akter applied for Lake-view flat near Dhanmondi 32', link: '/owner/applications', is_read: false, created_at: ago(2) },
      { id: 'n2', user_id: 't1', title: 'Visit rescheduled', body: 'Modern family apartment in Gulshan 2', link: '/tenant/visits', is_read: false, created_at: ago(1) },
    ],
    reports: [{ id: 'r1', property_id: 'p6', reporter_id: 't2', reason: 'Incorrect information', details: 'The listed rent differs from what was quoted on the phone.', status: 'open', created_at: ago(6) }],
  };
}
