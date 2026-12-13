# Orbitus Feature Catalogue

## Platform overview

Orbitus is a multi-school digital campus platform with role-specific portals for leadership, administration, academics, finance, transport, family communication, and student services.

## Administration

- School command dashboard
- Live student, attendance, fee, transport, incident, and approval summaries
- School registration and approval flow
- Role and membership management
- Tenant-aware administration
- Student directory and profile management
- Bulk student CSV import endpoint
- Document and report access
- Mid-year division transfer with dated enrollment segments
- Mid-year withdrawal / TC with clearance checks
- Historical attendance and academic-year summary across enrollment segments
- Audit and activity surfaces
- Demo-school reset endpoint

## Reception and admissions

- Student admission entry
- Admission number generation
- Student search and filtering
- Visitor pass creation
- Visitor check-in and check-out
- Host staff and purpose records
- Parent and staff appointment scheduling
- Appointment status management
- Document collection from the vault
- Reception-specific navigation

## Accounting and finance

- Accounting control desk
- Fee collection records
- UPI, cash, and bank-transfer collection modes
- Invoice and receipt views
- Payment reconciliation status
- Expense submission
- Expense approval state
- Daily collected, pending, and expense summaries
- Finance reports
- Accountant-specific navigation

## Attendance

- Class and section filtering
- Daily date selection
- Present, absent, and late cycle status
- Mark-all controls
- Register sealing
- Local attendance history
- Supabase attendance synchronization
- Offline attendance queue
- Automatic sync retry support

## Academics

- Teacher workspace
- Curriculum quiz studio
- Study resources
- Timetable
- Assignment workflows
- Subject and section management
- Assessment and report-card surfaces
- Student timetable and study deck

## Communication

- School bulletins and notices
- Academic, transit, event, and urgent categories
- Notice composer
- Role-targeted notices
- Communication center
- Background notice publishing
- OneSignal and Telegram notification integrations
- Offline notice queue

## Student services

- Student dashboard
- Daily timetable
- Homework and assignments
- Digital vault
- Student ID and report-card surfaces
- Library and resource access
- Activity, club, and house views
- Permission slips
- Lost and found
- Infirmary
- Safety resources

## Parent and guardian

- Parent portal
- Student and transport tracking views
- Fee and payment portal
- School notices
- Community communication
- Guardian login role

## Transport

- Live route telemetry
- Bus and route management
- Driver console
- Route delay reporting
- Student pickup and boarding state
- Transport map and location components
- Parent live-bus views

## HR and operations

- Employee profiles
- Departments
- Payroll records
- Visitor management
- PTM events
- Operational dashboards
- Incident management
- Substitute management

## Library

- Book catalogue
- Add-book workflow
- Issue and return workflow
- School and rack metadata

## AI

- OrbAI chat
- Gemini and Groq provider selectors
- Persona and subject selectors
- Deep-think mode
- Web-search option
- Voice input
- File and note attachment support
- Chat session history
- Model reasoning and search indicators

## Security and tenancy

- Supabase verified sessions
- JWT-derived backend user identity
- Active membership lookup
- Default and explicit tenant selection
- Role-based FastAPI dependencies
- Superadmin dependency
- Supabase RLS migrations
- Role-based Next.js middleware
- NPCI webhook secret validation
- Production startup secret validation
- Sanitized FastAPI production error responses
- Sync mutation receipts

## Offline and reliability

- Local mutation outbox
- Attendance queue
- Notice queue
- Grade mutation receipt support
- Automatic online recovery
- 30-second health polling
- Exponential retry backoff
- Portal connection status:
  - Online · Synced
  - Waking server...
  - Offline · N queued

## Deployment and operations

- Next.js production build
- FastAPI modular backend
- Render blueprint
- Custom `orbitus.study` domain support
- Supabase Auth callback support
- Health endpoint
- Migration runbook
- Administrator setup guide
- Staff and student launch checklist
- Production audit report

## Demo roles

- School administrator
- Teacher
- Student
- Parent
- Bus driver
- Receptionist
- Accountant
