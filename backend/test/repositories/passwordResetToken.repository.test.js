import { assert, test, describe, beforeAll, beforeEach, afterAll } from "vitest";
import PasswordResetTokenRepository from "../../src/repositories/passwordResetToken.repository.js";
import Database from "../../src/database/Database.js";
import PasswordResetToken from "../../src/models/PasswordResetToken.js";

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const CRAFTER_IDS = [2, 3, 4];

let db, dao;

/**
 * @param {number} crafterId
 * @param {string} tokenHash
 * @param {number} [expireAt]
 */
const newToken = (crafterId, tokenHash, expireAt = Date.now() + FIFTEEN_MINUTES) =>
	new PasswordResetToken({ crafterId, tokenHash, expireAt });

beforeAll(async () => {
	db = new Database({
		name: "test-password-reset-token",
		adminEmail: "admin@crafttogether.fr",
		adminNickname: "admin",
		adminPassword: "admin",
		encoding: "utf-8",
	});
	const connection = await db.init(true);
	dao = new PasswordResetTokenRepository(connection);
});

beforeEach(async () => {
	for (const crafterId of CRAFTER_IDS) {
		await dao.deleteByCrafterId(crafterId);
	}
});

afterAll(async () => {
	await db.drop();
});

describe("PasswordResetTokenRepository", () => {
	test("insert", async () => {
		const expireAt = Date.now() + FIFTEEN_MINUTES;
		const actual = await dao.insert(newToken(2, "hash-insert", expireAt));

		assert.isNotNull(actual);
		assert.isNumber(actual.id);

		const expected = new PasswordResetToken({
			id: actual.id,
			crafterId: 2,
			tokenHash: "hash-insert",
			expireAt,
		});
		assert.isTrue(actual.equals(expected));
		assert.isNull(actual.usedAt);
	});

	test("findById", async () => {
		const inserted = await dao.insert(newToken(2, "hash-find-id"));
		const actual = await dao.findById(inserted.id);

		assert.isNotNull(actual);
		assert.isTrue(actual.equals(inserted));
		assert.isNull(await dao.findById(9999));
	});

	test("findByTokenHash", async () => {
		const inserted = await dao.insert(newToken(3, "hash-find-hash"));
		const actual = await dao.findByTokenHash("hash-find-hash");

		assert.isNotNull(actual);
		assert.isTrue(actual.equals(inserted));
		assert.isNull(await dao.findByTokenHash("hash-inconnu"));
	});

	test("exists", async () => {
		const inserted = await dao.insert(newToken(2, "hash-exists"));

		assert.isTrue(await dao.exists(inserted));
		assert.isFalse(await dao.exists(new PasswordResetToken({ ...inserted, id: 9999 })));
		// Token jamais inséré (pas d'id)
		assert.isFalse(await dao.exists(newToken(2, "hash-pas-insere")));
	});

	test("isValid : token récent valide, token expiré invalide", async () => {
		await dao.insert(newToken(2, "hash-valide"));
		await dao.insert(newToken(3, "hash-expire", Date.now() - 1000));

		assert.isTrue((await dao.findByTokenHash("hash-valide")).isValid());
		assert.isFalse((await dao.findByTokenHash("hash-expire")).isValid());
	});

	test("deleteByCrafterId supprime uniquement les tokens de ce crafter", async () => {
		await dao.insert(newToken(2, "hash-morgan-1"));
		await dao.insert(newToken(2, "hash-morgan-2"));
		await dao.insert(newToken(3, "hash-max"));

		assert.equal(await dao.deleteByCrafterId(2), 2);
		assert.isNull(await dao.findByTokenHash("hash-morgan-1"));
		assert.isNull(await dao.findByTokenHash("hash-morgan-2"));
		// Le token de max n'est pas touché
		assert.isNotNull(await dao.findByTokenHash("hash-max"));
		// Plus rien à supprimer
		assert.equal(await dao.deleteByCrafterId(2), 0);
	});

	test("deleteByTokenHash", async () => {
		const inserted = await dao.insert(newToken(4, "hash-delete-hash"));
		const actual = await dao.deleteByTokenHash("hash-delete-hash");

		assert.isNotNull(actual);
		assert.isTrue(actual.equals(inserted));
		assert.isNull(await dao.findByTokenHash("hash-delete-hash"));
		assert.isNull(await dao.deleteByTokenHash("hash-delete-hash"));
	});

	test("delete (hérité du Dao, passe par deleteById)", async () => {
		const inserted = await dao.insert(newToken(4, "hash-delete"));
		const actual = await dao.delete(inserted);

		assert.isNotNull(actual);
		assert.isTrue(actual.equals(inserted));
		assert.isFalse(await dao.exists(inserted));
		assert.isNull(await dao.delete(inserted));
	});

	test("delete d'un token sans id", async () => {
		assert.isNull(await dao.delete(newToken(2, "hash-sans-id")));
	});
});
