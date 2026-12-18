// Read-only seed data, bundled with the app. Nothing a visitor does is
// written here — visitor state lives in the pd_leads cookie or the URL.

export type City = 'Dallas' | 'Austin' | 'Houston';
export const CITIES: City[] = ['Dallas', 'Austin', 'Houston'];

export interface Company { id: string; name: string; city: City; website: string }
export interface Contact { id: string; name: string; email: string; phone: string; companyId: string; role: string }
export interface Listing {
  id: string; address: string; city: City; price: number; beds: number; baths: number;
  sqft: number; status: 'Active' | 'Pending' | 'Coming soon'; contactId: string;
}

export const companies: Company[] = [
  { id: 'co1', name: 'Trinity Oak Realty', city: 'Dallas', website: 'https://trinityoakrealty.com' },
  { id: 'co2', name: 'Lone Star Lofts Group', city: 'Dallas', website: 'https://lonestarlofts.com' },
  { id: 'co3', name: 'Barton Creek Properties', city: 'Austin', website: 'https://bartoncreekprops.com' },
  { id: 'co4', name: 'Eastside Austin Homes', city: 'Austin', website: 'https://eastsideaustinhomes.com' },
  { id: 'co5', name: 'Bayou City Realty', city: 'Houston', website: 'https://bayoucityrealty.com' },
  { id: 'co6', name: 'Galleria Residential', city: 'Houston', website: 'https://galleriaresidential.com' },
];

export const contacts: Contact[] = [
  { id: 'c1', name: 'Maya Thompson', email: 'maya.thompson@trinityoakrealty.com', phone: '(214) 555-0141', companyId: 'co1', role: 'Listing Agent' },
  { id: 'c2', name: 'Jordan Ellis', email: 'jordan.ellis@trinityoakrealty.com', phone: '(214) 555-0187', companyId: 'co1', role: 'Broker Associate' },
  { id: 'c3', name: 'Priya Natarajan', email: 'priya.natarajan@lonestarlofts.com', phone: '(469) 555-0112', companyId: 'co2', role: 'Listing Agent' },
  { id: 'c4', name: 'Marcus Webb', email: 'marcus.webb@lonestarlofts.com', phone: '(469) 555-0173', companyId: 'co2', role: 'Managing Broker' },
  { id: 'c5', name: 'Diego Ramirez', email: 'diego.ramirez@bartoncreekprops.com', phone: '(512) 555-0126', companyId: 'co3', role: 'Listing Agent' },
  { id: 'c6', name: 'Hannah Lowe', email: 'hannah.lowe@bartoncreekprops.com', phone: '(512) 555-0158', companyId: 'co3', role: 'Buyer & Listing Agent' },
  { id: 'c7', name: 'Theo Park', email: 'theo.park@eastsideaustinhomes.com', phone: '(737) 555-0134', companyId: 'co4', role: 'Listing Agent' },
  { id: 'c8', name: 'Renee Castillo', email: 'renee.castillo@eastsideaustinhomes.com', phone: '(737) 555-0199', companyId: 'co4', role: 'Team Lead' },
  { id: 'c9', name: 'Samuel Okafor', email: 'samuel.okafor@bayoucityrealty.com', phone: '(713) 555-0105', companyId: 'co5', role: 'Listing Agent' },
  { id: 'c10', name: 'Grace Liu', email: 'grace.liu@bayoucityrealty.com', phone: '(713) 555-0164', companyId: 'co5', role: 'Broker Associate' },
  { id: 'c11', name: 'Ben Hartley', email: 'ben.hartley@galleriaresidential.com', phone: '(832) 555-0147', companyId: 'co6', role: 'Luxury Specialist' },
  { id: 'c12', name: 'Alicia Moreno', email: 'alicia.moreno@galleriaresidential.com', phone: '(832) 555-0181', companyId: 'co6', role: 'Listing Agent' },
];

export const listings: Listing[] = [
  // Dallas
  { id: 'L-101', address: '4812 Lakeshore Dr', city: 'Dallas', price: 489000, beds: 3, baths: 2, sqft: 1840, status: 'Active', contactId: 'c1' },
  { id: 'L-102', address: '7310 Wildflower Ln', city: 'Dallas', price: 465000, beds: 4, baths: 2.5, sqft: 2210, status: 'Active', contactId: 'c1' },
  { id: 'L-103', address: '2216 Bishop Arts Ct', city: 'Dallas', price: 455000, beds: 3, baths: 2, sqft: 1690, status: 'Pending', contactId: 'c2' },
  { id: 'L-104', address: '1509 Elm St #804', city: 'Dallas', price: 340000, beds: 2, baths: 2, sqft: 1120, status: 'Active', contactId: 'c2' },
  { id: 'L-105', address: '930 Greenville Ave', city: 'Dallas', price: 498500, beds: 3, baths: 2.5, sqft: 1975, status: 'Active', contactId: 'c3' },
  { id: 'L-106', address: '6618 Lakewood Blvd', city: 'Dallas', price: 725000, beds: 4, baths: 3, sqft: 2860, status: 'Coming soon', contactId: 'c3' },
  { id: 'L-107', address: '3301 McKinney Ave #210', city: 'Dallas', price: 310000, beds: 2, baths: 1, sqft: 980, status: 'Active', contactId: 'c4' },
  { id: 'L-108', address: '4405 Beverly Dr', city: 'Dallas', price: 1150000, beds: 5, baths: 4.5, sqft: 4320, status: 'Active', contactId: 'c4' },
  // Austin
  { id: 'L-201', address: '2104 Barton Hills Dr', city: 'Austin', price: 615000, beds: 3, baths: 2, sqft: 1760, status: 'Active', contactId: 'c5' },
  { id: 'L-202', address: '1807 Kinney Ave', city: 'Austin', price: 549000, beds: 2, baths: 2, sqft: 1290, status: 'Active', contactId: 'c5' },
  { id: 'L-203', address: '5509 Travis Country Cir', city: 'Austin', price: 489000, beds: 3, baths: 2.5, sqft: 2010, status: 'Active', contactId: 'c6' },
  { id: 'L-204', address: '410 Zilker Terrace', city: 'Austin', price: 875000, beds: 4, baths: 3, sqft: 2580, status: 'Pending', contactId: 'c6' },
  { id: 'L-205', address: '1123 Chicon St', city: 'Austin', price: 435000, beds: 2, baths: 2, sqft: 1150, status: 'Active', contactId: 'c7' },
  { id: 'L-206', address: '3907 Manor Rd', city: 'Austin', price: 525000, beds: 3, baths: 2, sqft: 1580, status: 'Coming soon', contactId: 'c7' },
  { id: 'L-207', address: '2811 E 12th St', city: 'Austin', price: 399000, beds: 3, baths: 2, sqft: 1430, status: 'Active', contactId: 'c8' },
  { id: 'L-208', address: '6200 Mueller Blvd', city: 'Austin', price: 689000, beds: 4, baths: 3, sqft: 2340, status: 'Active', contactId: 'c8' },
  // Houston
  { id: 'L-301', address: '1417 Heights Blvd', city: 'Houston', price: 579000, beds: 3, baths: 2.5, sqft: 2080, status: 'Active', contactId: 'c9' },
  { id: 'L-302', address: '822 W 19th St', city: 'Houston', price: 415000, beds: 3, baths: 2, sqft: 1620, status: 'Active', contactId: 'c9' },
  { id: 'L-303', address: '5310 Bellaire Blvd', city: 'Houston', price: 362000, beds: 2, baths: 2, sqft: 1240, status: 'Pending', contactId: 'c10' },
  { id: 'L-304', address: '9014 Braeswood Pl', city: 'Houston', price: 449000, beds: 4, baths: 2.5, sqft: 2450, status: 'Active', contactId: 'c10' },
  { id: 'L-305', address: '2700 Post Oak Blvd #1902', city: 'Houston', price: 995000, beds: 3, baths: 3.5, sqft: 2690, status: 'Active', contactId: 'c11' },
  { id: 'L-306', address: '11 Tanglewood Cir', city: 'Houston', price: 1480000, beds: 5, baths: 5, sqft: 5120, status: 'Coming soon', contactId: 'c11' },
  { id: 'L-307', address: '4419 Montrose Blvd', city: 'Houston', price: 329000, beds: 2, baths: 1.5, sqft: 1060, status: 'Active', contactId: 'c12' },
  { id: 'L-308', address: '7725 Westheimer Rd', city: 'Houston', price: 489000, beds: 3, baths: 2, sqft: 1890, status: 'Active', contactId: 'c12' },
];

export const getListing = (id: string) => listings.find((l) => l.id === id);
export const getContactById = (id: string) => contacts.find((c) => c.id === id);
export const getCompanyById = (id: string) => companies.find((c) => c.id === id);

export const formatPrice = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
