import "dotenv/config";
import sqlite3 from "sqlite3";
import argon2 from "argon2";
import fs from "node:fs/promises";

export default class Database {
	constructor({ name, adminEmail, adminNickname, adminPassword, encoding = "utf-8" }) {
		this.name = name;
		this.pathname = `./data/${name}.db`;
		this.adminEmail = adminEmail;
		this.adminNickname = adminNickname;
		this.adminPassword = adminPassword;
		this.encoding = encoding;
		this.connection = null;
	}

	async init(reset = false) {
		if (reset) {
			await this.drop();
			await this.executeFile(`./data/tables.sql`);
			await this.executeFile(`./data/views.sql`);
			await this.executeFile(`./data/triggers.sql`);
			await this.executeFile(`./data/indexes.sql`);
			await this.insertAdmin(this.adminEmail, this.adminNickname, this.adminPassword);
			await this.executeFile(`./data/tuples.sql`);
		}
		return this.getConnection();
	}

	async insertAdmin(email, nickname, password) {
		const passwordHash = await argon2.hash(password, { type: argon2.argon2id });

		await this.run(
			`INSERT INTO crafter (email, role, nickname, password_hash)
			VALUES (?, 'admin', ?, ?)`,
			[email.trim().toLowerCase(), nickname, passwordHash],
		);
	}

	async exists() {
		return doesFileExist(this.pathname);
	}

	async executeFile(filename) {
		if (await doesFileExist(filename)) {
			await this.exec(await fs.readFile(filename, this.encoding));
		}
	}

	exec(sql) {
		return new Promise((resolve, reject) => {
			this.getConnection().exec(sql, (err) => (err ? reject(err) : resolve()));
		});
	}

	run(sql, params = []) {
		return new Promise((resolve, reject) => {
			this.getConnection().run(sql, params, (err) => (err ? reject(err) : resolve()));
		});
	}

	getConnection() {
		if (this.connection === null) {
			this.connection = new sqlite3.Database(this.pathname, (err) => {
				if (err) {
					console.error(`Impossible d'ouvrir ${this.pathname} :`, err.message);
				}
			});
			this.connection.run("PRAGMA foreign_keys = ON;", (err) => {
				if (err) {
					console.error("Impossible d'activer les clés étrangères :", err.message);
				}
			});
		}
		return this.connection;
	}

	async drop() {
		await this.close();
		await fs.rm(this.pathname, { force: true });
	}

	async close() {
		if (this.connection === null) {
			return;
		}

		const connection = this.connection;
		this.connection = null;
		await new Promise((resolve, reject) => {
			connection.close((err) => (err ? reject(err) : resolve(undefined)));
		});
	}
}

async function doesFileExist(pathname) {
	return await fs
		.access(pathname)
		.then(() => true)
		.catch(() => false);
}
