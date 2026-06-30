CREATE TABLE IF NOT EXISTS public.users (
identity TEXT PRIMARY KEY,
"firstName"  TEXT NOT NULL,
"lastName"   TEXT NOT NULL,
"email"       TEXT NOT NULL,
"city"        TEXT NOT NULL,
"country"     TEXT NOT NULL,
"occupation"  TEXT NOT NULL
);

INSERT INTO public.users (identity, "firstName", "lastName", "email", "city", "country", "occupation") VALUES
('ID1001','Ada','Wang','ada@example.com','London','UK','Mathematician'),
('ID1002','Alan','Johnson','alan@example.com','Manchester','UK','Computer Scientist'),
('ID1003','Na','Li','li.na@example.com','Shanghai','China','Product Manager')