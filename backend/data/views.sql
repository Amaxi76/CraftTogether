DROP VIEW IF EXISTS joined_resource;
DROP VIEW IF EXISTS joined_combinaison;

CREATE VIEW IF NOT EXISTS joined_resource AS
    SELECT
        R.name AS resource_name,
        R.emoji AS resource_emoji,
        C.nickname AS crafter_nickname
    FROM resource AS R
    LEFT JOIN crafter AS C ON C.id = R.crafter_id;

CREATE VIEW IF NOT EXISTS joined_combinaison AS
    SELECT
        R1.name AS resource1_name,
        R1.emoji AS resource1_emoji,
        R2.name AS resource2_name,
        R2.emoji AS resource2_emoji,
        R3.name AS result_name,
        R3.emoji AS result_emoji,
        CR.nickname AS crafter_nickname
    FROM combinaison AS CO
    LEFT JOIN crafter AS CR ON CR.id = CO.crafter_id
    JOIN resource AS R1 ON R1.id = CO.resource1_id 
    JOIN resource AS R2 ON R2.id = CO.resource2_id 
    JOIN resource AS R3 ON R3.id = CO.result_id;
