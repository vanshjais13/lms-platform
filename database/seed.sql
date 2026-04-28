insert into catalog_items (serial_no, type, name, author, category, status, stock, cost, procurement_date) values
('SCB000001', 'book', 'Physics Fundamentals', 'A. Rao', 'Science', 'Available', 3, 650, '2026-01-10'),
('SCB000002', 'book', 'Chemistry Today', 'M. Iyer', 'Science', 'Issued', 0, 520, '2026-01-12'),
('ECB000001', 'book', 'Micro Economics', 'L. Sen', 'Economics', 'Available', 2, 780, '2026-02-02'),
('FCB000001', 'book', 'The Last Letter', 'N. Kapoor', 'Fiction', 'Available', 4, 430, '2026-02-20'),
('CHM000001', 'movie', 'Space Explorers', 'Studio North', 'Children', 'Available', 2, 350, '2026-03-05'),
('PDM000001', 'movie', 'Daily Discipline', 'Bright Films', 'Personal Development', 'Issued', 0, 410, '2026-03-12');

insert into memberships (membership_id, first_name, last_name, contact_number, contact_address, aadhar_card_no, start_date, end_date, status, pending_fine) values
('M1001', 'Asha', 'Mehta', '9876543210', 'Pune', '111122223333', '2026-01-01', '2026-07-01', 'Active', 0),
('M1002', 'Rahul', 'Nair', '9988776655', 'Mumbai', '444455556666', '2025-11-15', '2026-11-15', 'Active', 40);

insert into app_users (name, password_hash, active, admin) values
('adm', 'demo-password-adm', true, true),
('user', 'demo-password-user', true, false);

insert into issues (serial_no, item_name, membership_id, issue_date, return_date, fine_calculated, fine_paid, remarks) values
('SCB000002', 'Chemistry Today', 'M1001', current_date - interval '3 days', current_date + interval '12 days', 0, false, ''),
('PDM000001', 'Daily Discipline', 'M1002', current_date - interval '24 days', current_date - interval '9 days', 90, false, 'Overdue sample');

insert into issue_requests (membership_id, item_name, requested_date, request_fulfilled_date, status) values
('M1001', 'Micro Economics', current_date, null, 'Pending');
