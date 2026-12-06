alter table fishing_parties add column if not exists lake_lat double precision;
alter table fishing_parties add column if not exists lake_lng double precision;
alter table fishing_party_members add column if not exists checkin_lat double precision;
alter table fishing_party_members add column if not exists checkin_lng double precision;
