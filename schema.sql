BEGIN;
CREATE TABLE members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    available INTEGER NOT NULL DEFAULT 0 CHECK (available IN (0, 1))
);
-- Sample data: runs only when the table is first created.
INSERT INTO members (name, role, available) VALUES
    ('Alex Morgan', 'Project Manager', 1),
    ('Sarah Johnson', 'UI/UX Designer', 1),
    ('David Miller', 'Backend Developer', 0),
    ('Emily Davis', 'Frontend Developer', 1),
    ('James Wilson', 'QA Tester', 0),
    ('Olivia Brown', 'Database Administrator', 1),
    ('Daniel Smith', 'Software Engineer', 0),
    ('Sophia Taylor', 'HR Coordinator', 1);
COMMIT;
