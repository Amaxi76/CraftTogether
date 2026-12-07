INSERT INTO crafter (email, role, nickname, password_hash) VALUES
	('morgan@crafttogether.fr', 'user', 'morgan', '$argon2id$v=19$m=65536,t=3,p=4$X5FjISyKJdoXOzQBQ/ORPQ$ZCCd/NXYQjSiCLZiihImj2ZkdcQtzCczHglw6pVxpCo'),
	('max@crafttogether.fr', 'user', 'max', '$argon2id$v=19$m=65536,t=3,p=4$X5FjISyKJdoXOzQBQ/ORPQ$ZCCd/NXYQjSiCLZiihImj2ZkdcQtzCczHglw6pVxpCo'),
	('tom@crafttogether.fr', 'user', 'tom', '$argon2id$v=19$m=65536,t=3,p=4$X5FjISyKJdoXOzQBQ/ORPQ$ZCCd/NXYQjSiCLZiihImj2ZkdcQtzCczHglw6pVxpCo');

INSERT INTO resource (id, type, name, emoji) VALUES (1, 'basic', 'Air', '🌬️');
INSERT INTO resource (id, type, name, emoji) VALUES (2, 'basic', 'Eau', '💧');
INSERT INTO resource (id, type, name, emoji) VALUES (3, 'basic', 'Feu', '🔥');
INSERT INTO resource (id, type, name, emoji) VALUES (4, 'basic', 'Terre', '🌍');
INSERT INTO resource (id, type, name, emoji) VALUES (5, 'discovery', 'Tornade', '🌪️');
INSERT INTO resource (id, type, name, emoji) VALUES (6, 'discovery', 'Vague', '🌊');
INSERT INTO resource (id, type, name, emoji) VALUES (7, 'discovery', 'Fumée', '💨');
INSERT INTO resource (id, type, name, emoji) VALUES (8, 'discovery', 'Poussière', '🌫️');
INSERT INTO resource (id, type, name, emoji) VALUES (9, 'discovery', 'Lac', '🌊');
INSERT INTO resource (id, type, name, emoji) VALUES (10, 'discovery', 'Vapeur', '💨');
INSERT INTO resource (id, type, name, emoji) VALUES (11, 'discovery', 'Plante', '🌱');
INSERT INTO resource (id, type, name, emoji) VALUES (12, 'discovery', 'Volcan', '🌋');
INSERT INTO resource (id, type, name, emoji) VALUES (13, 'discovery', 'Lave', '💨');
INSERT INTO resource (id, type, name, emoji) VALUES (14, 'discovery', 'Montagne', '🏔️');

INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (1, 1, 5);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (1, 2, 6);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (1, 3, 7);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (1, 4, 8);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (2, 2, 9);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (2, 3, 10);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (2, 4, 11);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (3, 3, 12);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (3, 4, 13);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (4, 4, 14);

INSERT INTO advancement (crafter_id, resource_id) VALUES (2, 5);
INSERT INTO advancement (crafter_id, resource_id) VALUES (2, 6);
INSERT INTO advancement (crafter_id, resource_id) VALUES (2, 7);
INSERT INTO advancement (crafter_id, resource_id) VALUES (2, 8);
INSERT INTO advancement (crafter_id, resource_id) VALUES (2, 14);
INSERT INTO advancement (crafter_id, resource_id) VALUES (3, 5);
INSERT INTO advancement (crafter_id, resource_id) VALUES (3, 6);
INSERT INTO advancement (crafter_id, resource_id) VALUES (3, 9);
INSERT INTO advancement (crafter_id, resource_id) VALUES (3, 10);
INSERT INTO advancement (crafter_id, resource_id) VALUES (3, 14);
INSERT INTO advancement (crafter_id, resource_id) VALUES (4, 9);
INSERT INTO advancement (crafter_id, resource_id) VALUES (4, 10);
INSERT INTO advancement (crafter_id, resource_id) VALUES (4, 12);
INSERT INTO advancement (crafter_id, resource_id) VALUES (4, 13);
INSERT INTO advancement (crafter_id, resource_id) VALUES (4, 14);
