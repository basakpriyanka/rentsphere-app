# System diagrams
GitHub renders these Mermaid diagrams. To export images for a report, paste a block into mermaid.live.

## 1. System architecture
```mermaid
flowchart LR
  U[Browser] --> R[React SPA on Vercel]
  R --> S[Services]
  S --> A{API adapter}
  A -->|configured| SB[Supabase]
  A -->|no env keys| D[(Demo: localStorage)]
  SB --> AU[Auth]
  SB --> DB[(PostgreSQL + RLS + triggers)]
  SB --> ST[Storage]
```

## 2. Use case diagram
```mermaid
flowchart LR
  T([Tenant])
  O([Owner])
  A([Administrator])
  subgraph RentSphere
    u1(Search and compare)
    u2(Save favourite)
    u3(Apply for rental)
    u4(Schedule visit)
    u5(Report maintenance)
    u6(Manage listings)
    u7(Review applications)
    u8(Generate agreement)
    u9(Record rent)
    u10(Verify listings)
    u11(Manage users)
    u12(Review reports)
  end
  T --- u1 & u2 & u3 & u4 & u5
  O --- u4 & u5 & u6 & u7 & u8 & u9
  A --- u10 & u11 & u12
```

## 3. Activity diagram — rental application
```mermaid
flowchart TD
  s((Start)) --> a[Open property] --> b{Logged in as tenant?}
  b -- No --> l[Log in] --> a
  b -- Yes --> c[Fill and submit form] --> d{Valid and no active duplicate?}
  d -- No --> e[Show error] --> c
  d -- Yes --> f[Save as pending, notify owner] --> g{Owner decision}
  g -- Reject --> h[Status rejected, notify tenant] --> z((End))
  g -- Approve --> i[Status approved, notify tenant] --> j[Owner generates agreement] --> k[Property rented] --> z
```

## 4. Activity diagram — maintenance
```mermaid
flowchart TD
  s((Start)) --> a{Active agreement?}
  a -- No --> z((End))
  a -- Yes --> b[Submit request] --> c[Owner notified] --> d{Owner action}
  d -- Reject --> r[Rejected] --> z
  d -- Start work --> p[In progress] --> q[Resolved] --> z
```

## 5. Sequence diagram — application and approval
```mermaid
sequenceDiagram
  actor T as Tenant
  participant UI as React app
  participant DB as Supabase (RLS)
  actor O as Owner
  T->>UI: Submit application
  UI->>DB: insert rental_applications
  DB->>DB: guard trigger, unique index
  DB->>DB: insert notification for owner
  DB-->>UI: saved (pending)
  O->>UI: Accept
  UI->>DB: update status = approved
  DB->>DB: check ownership and transition
  DB->>DB: insert notification for tenant
  DB-->>UI: updated
  T->>UI: Open My Applications
  UI->>DB: select own applications
  DB-->>T: Approved
```

## 6. Sequence diagram — login
```mermaid
sequenceDiagram
  actor U as User
  participant UI
  participant Auth as Supabase Auth
  participant DB
  U->>UI: email and password
  UI->>Auth: signInWithPassword
  Auth-->>UI: session
  UI->>DB: select own profile
  DB-->>UI: role, is_active
  UI-->>U: role dashboard
```

## 7. Class diagram (domain model)
```mermaid
classDiagram
  class Profile { +uuid id; +string fullName; +string role; +bool isActive }
  class Property { +uuid id; +string title; +decimal monthlyRent; +string availability; +string verification }
  class PropertyImage { +string url; +int position }
  class RentalApplication { +string status; +date moveInDate; +approve(); +reject() }
  class VisitRequest { +date preferredDate; +string status; +reschedule() }
  class RentalAgreement { +date startDate; +date endDate; +string status; +toPdf() }
  class MaintenanceRequest { +string category; +string priority; +string status }
  class PaymentRecord { +date periodMonth; +decimal amount }
  Profile "1" --> "*" Property : owns
  Property "1" *-- "*" PropertyImage
  Property "1" --> "*" RentalApplication
  Profile "1" --> "*" RentalApplication : submits
  Property "1" --> "*" VisitRequest
  Property "1" --> "*" MaintenanceRequest
  RentalApplication "1" --> "0..1" RentalAgreement
  RentalAgreement "1" --> "*" PaymentRecord
```
Methods show domain behaviour; in code these are service functions and database triggers, not JavaScript classes.

## 8. Entity relationship diagram
```mermaid
erDiagram
  profiles ||--o{ properties : owns
  properties ||--o{ property_images : has
  profiles ||--o{ favourites : saves
  properties ||--o{ favourites : saved_in
  properties ||--o{ rental_applications : receives
  profiles ||--o{ rental_applications : submits
  properties ||--o{ visit_requests : receives
  profiles ||--o{ visit_requests : requests
  rental_applications ||--o| rental_agreements : produces
  properties ||--o{ rental_agreements : covers
  rental_agreements ||--o{ payment_records : has
  properties ||--o{ maintenance_requests : has
  profiles ||--o{ maintenance_requests : files
  profiles ||--o{ notifications : receives
  properties ||--o{ reports : reported_in
  profiles ||--o{ reports : files
```

## 9. DFD level 0 (context)
```mermaid
flowchart LR
  T[Tenant] -->|search, applications, requests| S((RentSphere))
  S -->|listings, statuses, agreements| T
  O[Owner] -->|listings, decisions, rent records| S
  S -->|applications, requests| O
  A[Administrator] -->|verification, account actions| S
  S -->|statistics, reports| A
```

## 10. DFD level 1
```mermaid
flowchart TB
  T[Tenant]
  O[Owner]
  A[Admin]
  P1((1 Accounts))
  P2((2 Listings))
  P3((3 Applications and visits))
  P4((4 Tenancy))
  P5((5 Administration))
  D1[(Profiles)]
  D2[(Properties)]
  D3[(Applications and visits)]
  D4[(Agreements, payments, maintenance)]
  T --> P1
  O --> P1
  P1 <--> D1
  O --> P2
  P2 <--> D2
  D2 --> T
  T --> P3
  O --> P3
  P3 <--> D3
  P3 --> P4
  O --> P4
  T --> P4
  P4 <--> D4
  A --> P5
  P5 <--> D1
  P5 <--> D2
```
