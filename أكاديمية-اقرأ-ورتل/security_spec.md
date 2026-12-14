# Security Specification — أكاديمية اقرأ ورتل

## 1. Data Invariants
1. **No Self-Assigned Admin**: Public user creation in `/users/{userId}` only permits `role in ['student', 'teacher']`. Admin privileges require an explicit `/admins/{uid}` record or verified project owner identity.
2. **Role Immutability**: Users cannot update their `role` or `uid` after creation.
3. **Enrollment Gate**: Students can only create `/enrollments` with `status == 'pending'`, `studentUid == request.auth.uid`, and no `assignedTeacherId`. Only Admin can transition enrollments to `approved`, `rejected`, `active`, `completed`, or `suspended`.
4. **Course Pricing Authority**: `/courses` are readable publicly, but writable exclusively by Admin. Teachers and students cannot alter course prices.
5. **Teacher-Only Attendance & Progress**: Students can read their own `/attendance`, `/student_progress`, and `/recitation_notes`, but NEVER create, update, or delete them. Only the assigned teacher or Admin can write them.
6. **PII Isolation**: Emails and phone numbers are isolated in `/users/{userId}/private/contact` and `/teachers/{teacherId}/private/contact` (owner + Admin only), never exposed in public `/teachers` queries.
7. **Classroom Gate**: A classroom or lesson cannot exist or be entered unless created by Admin upon enrollment approval, linking a valid student and teacher.
8. **Append-Only Audit Trail**: `/activity_logs` cannot be updated or deleted by any client.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Self-Admin Escalation**: Creating `/users/{uid}` with `{ role: 'admin' }`.
2. **Role Mutation**: Updating `/users/{uid}` changing `role` from `'student'` to `'admin'`.
3. **Shadow Field Injection**: Creating `/enrollments/{id}` with `{ ..., isApprovedByBypass: true }`.
4. **Enrollment Status Shortcutting**: Student creating `/enrollments/{id}` with `status: 'approved'` and `assignedTeacherId: 't1'`.
5. **Student Self-Attendance**: Student creating `/attendance/{id}` for themselves.
6. **Teacher Price Tampering**: Teacher updating `/courses/course-noor` with `{ priceEgp: 1 }`.
7. **Unassigned Teacher Student Read**: Teacher A reading `/students/{studentB}` assigned to Teacher B.
8. **Cross-Student Data Read**: Student A reading `/enrollments` or `/attendance` belonging to Student B.
9. **PII Scraping**: Signed-in user reading `/users/{otherUid}/private/contact`.
10. **Email Spoofing Admin Bypass**: Token with admin email string where `email_verified == false`.
11. **ID Poisoning**: Creating `/enrollments/{1500_char_id}` exceeding 128 chars or invalid regex.
12. **Activity Log Tampering**: Deleting or updating an existing document in `/activity_logs/{logId}`.
