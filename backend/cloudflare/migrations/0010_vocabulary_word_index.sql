-- Word pages (/tu-vung?tu=...) look a word up by its text. Without this index each lookup reads the
-- whole vocabulary table.
CREATE INDEX vocabulary_japanese ON vocabulary (japanese);
