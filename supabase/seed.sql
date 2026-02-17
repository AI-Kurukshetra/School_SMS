insert into public.classes (id, name, teacher, room) values
  ('6A', 'Grade 6A', 'Mrs. Alvarez', 'B-104'),
  ('7B', 'Grade 7B', 'Mr. Morgan', 'C-210'),
  ('8C', 'Grade 8C', 'Ms. Carter', 'A-315')
on conflict (id) do update set
  name = excluded.name,
  teacher = excluded.teacher,
  room = excluded.room;

insert into public.students (id, name, class_id, status, dob, guardian, phone) values
  ('st-1', 'Ava Patel', '6A', 'Active', '2013-04-16', 'Neha Patel', '(415) 555-0191'),
  ('st-2', 'Kai Morales', '6A', 'Active', '2013-01-08', 'Miguel Morales', '(415) 555-0134'),
  ('st-3', 'Zoe Kim', '6A', 'On Leave', '2013-09-22', 'Hana Kim', '(415) 555-0177'),
  ('st-4', 'Luca Rossi', '7B', 'Active', '2012-11-03', 'Marco Rossi', '(415) 555-0156'),
  ('st-5', 'Noah Reed', '7B', 'Active', '2012-07-29', 'Sophie Reed', '(415) 555-0112'),
  ('st-6', 'Emma Cruz', '7B', 'Active', '2012-05-14', 'Luis Cruz', '(415) 555-0129'),
  ('st-7', 'Aria Das', '8C', 'Active', '2011-02-09', 'Sanjay Das', '(415) 555-0188'),
  ('st-8', 'Maya Singh', '8C', 'Active', '2011-08-30', 'Ravi Singh', '(415) 555-0164'),
  ('st-9', 'Leo Park', '8C', 'Active', '2011-12-12', 'Sora Park', '(415) 555-0103')
on conflict (id) do update set
  name = excluded.name,
  class_id = excluded.class_id,
  status = excluded.status,
  dob = excluded.dob,
  guardian = excluded.guardian,
  phone = excluded.phone;

insert into public.attendance (id, student_id, class_id, status, note) values
  (1, 'st-1', '6A', 'Present', null),
  (2, 'st-2', '6A', 'Present', null),
  (3, 'st-3', '6A', 'Late', 'Check-in at 9:18 AM'),
  (4, 'st-4', '7B', 'Present', null),
  (5, 'st-5', '7B', 'Absent', 'Parent notified'),
  (6, 'st-6', '7B', 'Present', null),
  (7, 'st-7', '8C', 'Present', null),
  (8, 'st-8', '8C', 'Present', null),
  (9, 'st-9', '8C', 'Absent', 'Sick leave')
on conflict (id) do update set
  student_id = excluded.student_id,
  class_id = excluded.class_id,
  status = excluded.status,
  note = excluded.note;

insert into public.fee_records (id, student_id, total, paid, due_date, status) values
  (1, 'st-1', 3200, 2100, '2026-03-15', 'Overdue'),
  (2, 'st-2', 3200, 3200, '2026-03-15', 'Paid'),
  (3, 'st-3', 3200, 1500, '2026-03-15', 'Overdue'),
  (4, 'st-4', 3400, 3000, '2026-03-20', 'Due'),
  (5, 'st-5', 3400, 3400, '2026-03-20', 'Paid'),
  (6, 'st-6', 3400, 2100, '2026-03-20', 'Due'),
  (7, 'st-7', 3600, 1800, '2026-03-28', 'Overdue'),
  (8, 'st-8', 3600, 3600, '2026-03-28', 'Paid'),
  (9, 'st-9', 3600, 1200, '2026-03-28', 'Overdue')
on conflict (id) do update set
  student_id = excluded.student_id,
  total = excluded.total,
  paid = excluded.paid,
  due_date = excluded.due_date,
  status = excluded.status;

insert into public.fee_payments (id, fee_record_id, date, amount, method) values
  (1, 1, '2025-12-12', 900, 'Bank transfer'),
  (2, 1, '2026-01-15', 1200, 'Card'),
  (3, 2, '2025-11-20', 1600, 'Card'),
  (4, 2, '2026-01-20', 1600, 'Card'),
  (5, 3, '2025-12-05', 1500, 'Cash'),
  (6, 4, '2025-12-22', 1800, 'Bank transfer'),
  (7, 4, '2026-01-28', 1200, 'Card'),
  (8, 5, '2025-11-12', 1700, 'Card'),
  (9, 5, '2026-01-12', 1700, 'Card'),
  (10, 6, '2025-12-18', 2100, 'Bank transfer'),
  (11, 7, '2025-12-08', 1800, 'Cash'),
  (12, 8, '2025-11-30', 1800, 'Card'),
  (13, 8, '2026-01-30', 1800, 'Card'),
  (14, 9, '2025-12-15', 1200, 'Bank transfer')
on conflict (id) do update set
  fee_record_id = excluded.fee_record_id,
  date = excluded.date,
  amount = excluded.amount,
  method = excluded.method;

insert into public.reports (id, name, period, owner, status) values
  (1, 'Attendance Summary', 'Week of Feb 10', 'Admin', 'Ready'),
  (2, 'Fee Collection Snapshot', 'January', 'Finance', 'Ready'),
  (3, 'Student Performance Export', 'Q1', 'Academics', 'Ready')
on conflict (id) do update set
  name = excluded.name,
  period = excluded.period,
  owner = excluded.owner,
  status = excluded.status;

insert into public.activity_feed (id, text, created_at) values
  (1, 'Attendance synced for Grade 6A.', '2026-02-17T09:12:00Z'),
  (2, 'Payment posted for Kai Morales.', '2026-02-17T09:18:00Z'),
  (3, 'Reports exported for January cycle.', '2026-02-17T09:30:00Z')
on conflict (id) do update set
  text = excluded.text,
  created_at = excluded.created_at;
