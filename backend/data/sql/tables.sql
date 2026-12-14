DROP TABLE IF EXISTS crafter;
DROP TABLE IF EXISTS resource;
DROP TABLE IF EXISTS combinaison;
DROP TABLE IF EXISTS advancement;

CREATE TABLE IF NOT EXISTS crafter (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role in ('user', 'admin')),
    nickname TEXT UNIQUE NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    session_version INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS password_reset_token (
    id INTEGER PRIMARY KEY,
    crafter_id INTEGER NOT NULL REFERENCES crafter(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expire_at INTEGER NOT NULL,
    used_at INTEGER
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
