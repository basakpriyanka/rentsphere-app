# Software Requirements Specification — RentSphere

## 1. Introduction
**Purpose.** Defines the requirements of RentSphere for developers, testers and course assessors.
**Scope.** A web platform covering property discovery, applications, visits, agreements, rent records and maintenance. Online payment and legal e-signature are out of scope.
**Definitions.** *RLS* – Row Level Security. *Active application* – pending, under review or approved. *Verified listing* – approved by an administrator.

## 2. Overall description
**Users:** Tenant, Property Owner, Administrator, and unregistered Visitor.
**Environment:** modern desktop and mobile browsers; Supabase backend; Vercel hosting.
**Constraints:** React, Vite, Tailwind, Supabase. Amounts in Bangladeshi taka.
**Assumptions:** users have internet access and an email address; payments happen outside the system.

## 3. Functional requirements
| ID | Requirement | Actor |
|---|---|---|
| FR-01 | Register with name, email, password, phone and role (tenant or owner only) | Visitor |
| FR-02 | Log in, log out, reset password | All |
| FR-03 | Search, filter, sort and page through verified listings | All |
| FR-04 | View property details and compare up to three | All |
| FR-05 | Save and remove favourites | Tenant |
| FR-06 | Submit, track and withdraw a pending application; no duplicate active application | Tenant |
| FR-07 | Request a visit; cancel it or accept a suggested time | Tenant |
| FR-08 | Create, edit, delete/archive own listings and images; set availability | Owner |
| FR-09 | Mark under review, approve or reject applications | Owner |
| FR-10 | Accept, reject or reschedule visits | Owner |
| FR-11 | Generate an agreement for an approved application, download PDF, end tenancy | Owner (tenant downloads) |
| FR-12 | Submit maintenance with optional photo for a rented home | Tenant |
| FR-13 | Update maintenance status | Owner |
| FR-14 | Record monthly rent; view records | Owner records, both view |
| FR-15 | Receive in-app notifications | Tenant, Owner |
| FR-16 | Report a listing | Signed-in users |
| FR-17 | View statistics, charts and recent activity | Admin |
| FR-18 | Deactivate and reactivate accounts | Admin |
| FR-19 | Verify, reject and remove listings; resolve reports | Admin |
| FR-20 | Manage own profile | All |

## 4. Non-functional requirements
| ID | Category | Requirement | How addressed |
|---|---|---|---|
| NFR-01 | Security | Authorization enforced by the database | RLS policies and triggers |
| NFR-02 | Security | No privileged key in the client | Anon key only |
| NFR-03 | Security | Uploads restricted by type, size and owner folder | Storage bucket limits and policies |
| NFR-04 | Usability | Usable from 390 px to desktop width | Responsive Tailwind layout |
| NFR-05 | Accessibility | Labelled controls, keyboard focus, Escape closes dialogs | Semantic HTML, ARIA |
| NFR-06 | Integrity | Invalid states rejected | Check constraints, unique indexes, triggers |
| NFR-07 | Maintainability | Layered code | components / features / services / lib |
| NFR-08 | Performance | Frequently searched columns indexed | See `schema.sql` (no load test performed) |

## 5. Use case descriptions
### UC-01 Apply for a rental
- **Actor:** Tenant. **Precondition:** logged in; listing verified and available.
- **Main flow:** open property → Apply → fill form → submit → application saved as *pending* → owner notified.
- **Alternatives:** duplicate active application or past move-in date → rejected with message.
- **Postcondition:** tenant sees the application in *My Applications*.

### UC-02 Review an application
- **Actor:** Owner. **Precondition:** application on own property.
- **Main flow:** open applications → mark under review (optional) → accept or reject → tenant notified.
- **Alternative:** another owner's application is not visible or editable.

### UC-03 Generate an agreement
- **Actor:** Owner. **Precondition:** application approved; no active agreement on the property.
- **Main flow:** Generate → confirm rent, dates, terms → saved → property becomes *rented* → PDF downloadable.

### UC-04 Schedule a visit
- **Actors:** Tenant, Owner. **Main flow:** tenant proposes date/time → owner accepts, rejects or suggests another → tenant accepts or cancels.

### UC-05 Report maintenance
- **Actor:** Tenant with an active agreement. **Main flow:** choose property, category, priority, description, photo → owner notified → owner sets In Progress / Resolved / Rejected.

### UC-06 Publish a listing
- **Actors:** Owner, Admin. **Main flow:** owner adds property (status *pending*) → admin verifies → listing becomes public. Editing title, description or address returns it to *pending*.
