# Orbitus Staff and Student Launch Checklist

## Before launch

- [ ] Use `https://orbitus.study` and confirm the lock icon and HTTPS certificate.
- [ ] Confirm school registration and administrator approval are complete.
- [ ] Confirm staff, teachers, students, and parents are assigned to the correct roles.
- [ ] Confirm receptionists can access admissions, visitors, appointments, and documents only.
- [ ] Confirm accountants can access fees, reconciliation, expenses, and finance reports only.
- [ ] Confirm test accounts exist for each role.
- [ ] Confirm email login and password reset work.
- [ ] Confirm Google or Microsoft login works if enabled.
- [ ] Confirm logout works on shared computers.
- [ ] Confirm the latest database migration has been applied.
- [ ] Confirm database backups are current.
- [ ] Confirm no real student records are used for the school-fair demo.

## Staff setup

- [ ] Open the school administration area.
- [ ] Upload or enter the academic session and timetable.
- [ ] Create class and section groups.
- [ ] Add staff and teacher accounts.
- [ ] Assign subjects and class responsibilities.
- [ ] Publish notices and test delivery.
- [ ] Configure attendance rules.
- [ ] Configure fees and payment methods only after provider test transactions pass.
- [ ] Configure transport routes if they will be used.
- [ ] Confirm each staff account can see only authorised data.

## Student setup

- [ ] Open `/portals` or the school login link.
- [ ] Sign in with the assigned student account.
- [ ] Confirm class, roll number, subjects, and timetable.
- [ ] Confirm notices and assignments are visible.
- [ ] Confirm the student cannot open admin or teacher-only pages.
- [ ] Save or bookmark `https://orbitus.study`.
- [ ] Record login trouble with account name and device type.

## Fair-day demonstration

- [ ] Use demo accounts, not real passwords or real student data.
- [ ] Keep an administrator account ready for role switching.
- [ ] Preload a few realistic but fictional notices and assignments.
- [ ] Test attendance, timetable, AI chat, and one parent or staff view.
- [ ] Keep the Render service active to avoid a cold start.
- [ ] Keep the Wi-Fi and mobile fallback tested.
- [ ] Record any bug with page name, device, time, and screenshot.

## First school week

- [ ] Create a small pilot group before opening for everyone.
- [ ] Monitor login failures and support requests daily.
- [ ] Check Supabase auth and database usage.
- [ ] Check Render CPU, memory, and response times.
- [ ] Review failed notifications and email dispatches.
- [ ] Rotate or revoke demo accounts after the fair.
- [ ] Prepare a response plan for maintenance or downtime.
- [ ] Collect feedback from staff before enabling optional features.
