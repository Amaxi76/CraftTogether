CREATE TRIGGER IF NOT EXISTS combinaison_trigger
    BEFORE INSERT ON combinaison
    FOR EACH ROW
BEGIN
    SELECT CASE
        WHEN EXISTS (
            SELECT 1
            FROM combinaison
            WHERE (resource1_id = NEW.resource1_id AND resource2_id = NEW.resource2_id)
            OR (resource1_id = NEW.resource2_id AND resource2_id = NEW.resource1_id)
        )
        THEN RAISE(ABORT, 'This combinaison is already present in the table')
    END;
END;
