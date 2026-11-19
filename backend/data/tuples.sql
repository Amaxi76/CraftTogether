INSERT INTO crafter (nickname, password) VALUES ("morgan", "1234");
INSERT INTO crafter (nickname, password) VALUES ("max", "1234");
INSERT INTO crafter (nickname, password) VALUES ("tom", "1234");

INSERT INTO resource (id, type, name, emoji) VALUES (1, "basic", "Air", "🌬️");
INSERT INTO resource (id, type, name, emoji) VALUES (2, "basic", "Eau", "💧");
INSERT INTO resource (id, type, name, emoji) VALUES (3, "basic", "Feu", "🔥");
INSERT INTO resource (id, type, name, emoji) VALUES (4, "basic", "Terre", "🌍");

INSERT INTO resource (id, type, name, emoji) VALUES (5, "discovery", "Tornade", "🌪️");
INSERT INTO resource (id, type, name, emoji) VALUES (6, "discovery", "Vague", "🌊");
INSERT INTO resource (id, type, name, emoji) VALUES (7, "discovery", "Fumée", "💨");
INSERT INTO resource (id, type, name, emoji) VALUES (8, "discovery", "Poussière", "🌫️");
INSERT INTO resource (id, type, name, emoji) VALUES (9, "discovery", "Lac", "🌊");
INSERT INTO resource (id, type, name, emoji) VALUES (10, "discovery", "Vapeur", "💨");
INSERT INTO resource (id, type, name, emoji) VALUES (12, "discovery", "Plante", "🌱");
INSERT INTO resource (id, type, name, emoji) VALUES (13, "discovery", "Volcan", "🌋");
INSERT INTO resource (id, type, name, emoji) VALUES (14, "discovery", "Lave", "💨");
INSERT INTO resource (id, type, name, emoji) VALUES (15, "discovery", "Montagne", "🏔️");

INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (1, 1, 5);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (1, 2, 6);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (1, 3, 7);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (1, 4, 8);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (2, 2, 9);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (2, 3, 10);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (2, 4, 12);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (3, 3, 13);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (3, 4, 14);
INSERT INTO combinaison (resource1_id, resource2_id, result_id) VALUES (4, 4, 15);
