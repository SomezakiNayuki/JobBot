-- V1's third unnamed job check compares the two timestamps.
ALTER TABLE job DROP CHECK job_chk_3, DROP COLUMN expires_at;
