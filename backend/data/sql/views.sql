DROP VIEW IF EXISTS joined_resource;
DROP VIEW IF EXISTS joined_combinaison;
DROP VIEW IF EXISTS joined_advancement;

CREATE VIEW IF NOT EXISTS joined_resource AS
    SELECT
        R.id AS resource_id,
        R.type AS resource_type,
        R.name AS resource_name,
        R.emoji AS resource_emoji,
        R.weight AS resource_weight,
        R.effect AS resource_effect,

        C.id AS crafter_id,
        C.role AS crafter_role,
        C.nickname AS crafter_nickname
    FROM resource AS R
    LEFT JOIN crafter AS C ON C.id = R.crafter_id
;

CREATE VIEW IF NOT EXISTS joined_combinaison AS
    SELECT
        CO.id AS combinaison_id,
        CO.json AS json,

        R1.resource_id AS resource1_id,
        R1.resource_type AS resource1_type,
        R1.resource_name AS resource1_name,
        R1.resource_emoji AS resource1_emoji,
        R1.resource_weight AS resource1_weight,
        R1.resource_effect AS resource1_effect,
        R1.crafter_id AS resource1_crafter_id,
        R1.crafter_role AS resource1_crafter_role,
        R1.crafter_nickname AS resource1_crafter_nickname,

        R2.resource_id AS resource2_id,
        R2.resource_type AS resource2_type,
        R2.resource_name AS resource2_name,
        R2.resource_emoji AS resource2_emoji,
        R1.resource_weight AS resource2_weight,
        R1.resource_effect AS resource2_effect,
        R2.crafter_id AS resource2_crafter_id,
        R2.crafter_role AS resource2_crafter_role,
        R2.crafter_nickname AS resource2_crafter_nickname,

        R3.resource_id AS result_id,
        R3.resource_type AS result_type,
        R3.resource_name AS result_name,
        R3.resource_emoji AS result_emoji,
        R3.resource_weight AS result_weight,
        R3.resource_effect AS result_effect,
        R3.crafter_id AS result_crafter_id,
        R3.crafter_role AS result_crafter_role,
        R3.crafter_nickname AS result_crafter_nickname,

        CR.id AS crafter_id,
        CR.role AS crafter_role,
        CR.nickname AS crafter_nickname
    FROM combinaison AS CO
    LEFT JOIN crafter AS CR ON CR.id = CO.crafter_id
    JOIN joined_resource AS R1 ON R1.resource_id = CO.resource1_id
    JOIN joined_resource AS R2 ON R2.resource_id = CO.resource2_id
    JOIN joined_resource AS R3 ON R3.resource_id = CO.result_id
;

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
        CO.resource1_weight AS resource1_weight,
        CO.resource1_effect AS resource1_effect,
        CO.resource1_crafter_id AS resource1_crafter_id,
        CO.resource1_crafter_role AS resource1_crafter_role,
        CO.resource1_crafter_nickname AS resource1_crafter_nickname,

        CO.resource2_id AS resource2_id,
        CO.resource2_type AS resource2_type,
        CO.resource2_name AS resource2_name,
        CO.resource2_emoji AS resource2_emoji,
        CO.resource2_weight AS resource2_weight,
        CO.resource2_effect AS resource2_effect,
        CO.resource2_crafter_id AS resource2_crafter_id,
        CO.resource2_crafter_role AS resource2_crafter_role,
        CO.resource2_crafter_nickname AS resource2_crafter_nickname,

        CO.result_id AS result_id,
        CO.result_type AS result_type,
        CO.result_name AS result_name,
        CO.result_emoji AS result_emoji,
        CO.result_weight AS result_weight,
        CO.result_effect AS result_effect,
        CO.result_crafter_id AS result_crafter_id,
        CO.result_crafter_role AS result_crafter_role,
        CO.result_crafter_nickname AS result_crafter_nickname
    FROM advancement AS A
    JOIN crafter AS CR ON CR.id = A.crafter_id
    JOIN joined_combinaison AS CO ON CO.combinaison_id = A.combinaison_id
;
