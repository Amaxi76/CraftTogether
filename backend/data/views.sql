DROP VIEW IF EXISTS joined_resource;
DROP VIEW IF EXISTS joined_combinaison;
DROP VIEW IF EXISTS joined_advancement;

CREATE VIEW IF NOT EXISTS joined_resource AS
    SELECT
        R.id AS resource_id,
        R.type AS resource_type,
        R.name AS resource_name,
        R.emoji AS resource_emoji,
        C.id AS crafter_id,
        C.role AS crafter_role,
        C.nickname AS crafter_nickname
    FROM resource AS R
    LEFT JOIN crafter AS C ON C.id = R.crafter_id;

CREATE VIEW IF NOT EXISTS joined_combinaison AS
    SELECT
        CO.id AS combinaison_id,
        CO.json AS json,
        R1.id AS resource1_id,
        R1.type AS resource1_type,
        R1.name AS resource1_name,
        R1.emoji AS resource1_emoji,
        R2.id AS resource2_id,
        R2.type AS resource2_type,
        R2.name AS resource2_name,
        R2.emoji AS resource2_emoji,
        R3.id AS result_id,
        R3.type AS result_type,
        R3.name AS result_name,
        R3.emoji AS result_emoji,
        CR.id AS crafter_id,
        CR.role AS crafter_role,
        CR.nickname AS crafter_nickname
    FROM combinaison AS CO
    LEFT JOIN crafter AS CR ON CR.id = CO.crafter_id
    JOIN resource AS R1 ON R1.id = CO.resource1_id
    JOIN resource AS R2 ON R2.id = CO.resource2_id
    JOIN resource AS R3 ON R3.id = CO.result_id;

CREATE VIEW IF NOT EXISTS joined_advancement AS
    SELECT
        A.id AS advancement_id,
        A.discovered_at AS advancement_discovered_at,
        CR.id AS crafter_id,
        CR.role AS crafter_role,
        CR.nickname AS crafter_nickname,
        CO.combinaison_id AS combinaison_id,
        CO.json AS json,
        CO.resource1_id AS resource1_id,
        CO.resource1_type AS resource1_type,
        CO.resource1_name AS resource1_name,
        CO.resource1_emoji AS resource1_emoji,
        CO.resource2_id AS resource2_id,
        CO.resource2_type AS resource2_type,
        CO.resource2_name AS resource2_name,
        CO.resource2_emoji AS resource2_emoji,
        CO.result_id AS result_id,
        CO.result_type AS result_type,
        CO.result_name AS result_name,
        CO.result_emoji AS result_emoji
    FROM advancement AS A
    JOIN crafter AS CR ON CR.id = A.crafter_id
    JOIN joined_combinaison AS CO ON CO.combinaison_id = A.combinaison_id;
