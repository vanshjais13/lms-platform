drop table if exists issue_requests;
drop table if exists issues;
drop table if exists app_users;
drop table if exists memberships;
drop table if exists catalog_items;

create table catalog_items (
  serial_no varchar(20) primary key,
  type varchar(10) not null check (type in ('book', 'movie')),
  name varchar(150) not null,
  author varchar(150) not null,
  category varchar(80) not null,
  status varchar(20) not null check (status in ('Available', 'Issued', 'Maintenance')),
  stock integer not null default 1 check (stock >= 0),
  cost numeric(10, 2) not null check (cost >= 0),
  procurement_date date not null
);

create table memberships (
  membership_id varchar(20) primary key,
  first_name varchar(80) not null,
  last_name varchar(80) not null,
  contact_number varchar(20) not null,
  contact_address text not null,
  aadhar_card_no varchar(20) not null,
  start_date date not null,
  end_date date not null,
  status varchar(20) not null check (status in ('Active', 'Inactive')),
  pending_fine numeric(10, 2) not null default 0
);

create table app_users (
  user_id bigserial primary key,
  name varchar(100) not null unique,
  password_hash text not null,
  active boolean not null default true,
  admin boolean not null default false
);

create table issues (
  issue_id bigserial primary key,
  serial_no varchar(20) not null references catalog_items(serial_no),
  item_name varchar(150) not null,
  membership_id varchar(20) not null references memberships(membership_id),
  issue_date date not null,
  return_date date not null,
  actual_return_date date,
  fine_calculated numeric(10, 2) not null default 0,
  fine_paid boolean not null default false,
  remarks text,
  constraint issue_return_window check (return_date <= issue_date + interval '15 days')
);

create table issue_requests (
  request_id bigserial primary key,
  membership_id varchar(20) not null references memberships(membership_id),
  item_name varchar(150) not null,
  requested_date date not null,
  request_fulfilled_date date,
  status varchar(20) not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected'))
);
