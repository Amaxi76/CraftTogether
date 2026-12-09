DROP TABLE IF EXISTS crafter;
DROP TABLE IF EXISTS resource;
DROP TABLE IF EXISTS combinaison;
DROP TABLE IF EXISTS advancement;

CREATE TABLE crafter (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT UNIQUE,
    auth_at DATETIME,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role in ('user', 'admin')),
    nickname TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
);

CREATE TABLE resource (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL DEFAULT 'custom' CHECK (type in ('basic', 'discovery', 'custom')),
    name TEXT UNIQUE NOT NULL,
    emoji TEXT NOT NULL,
    weight REAL,
    effect TEXT,
    crafter_id INTEGER REFERENCES crafter (id)
);

CREATE TABLE combinaison (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    resource1_id INTEGER NOT NULL REFERENCES resource (id) ON DELETE CASCADE,
    resource2_id INTEGER NOT NULL REFERENCES resource (id) ON DELETE CASCADE,
    result_id INTEGER NOT NULL REFERENCES resource (id) ON DELETE CASCADE,
    crafter_id INTEGER REFERENCES crafter (id) ON DELETE CASCADE,
    json TEXT,

    UNIQUE (resource1_id, resource2_id)
);

CREATE TABLE advancement (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    crafter_id INTEGER NOT NULL REFERENCES crafter (id) ON DELETE CASCADE,
    combinaison_id INTEGER NOT NULL REFERENCES combinaison (id) ON DELETE CASCADE,
    discovered_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (crafter_id, combinaison_id)
);
