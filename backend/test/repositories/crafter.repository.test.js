import { assert, expect, test, describe, beforeAll, afterAll } from "vitest";
import CrafterRepository from "../../src/repositories/crafter.repository.js";
import Database from "../../src/database/Database.js";
import Crafter from "../../src/models/Crafter.js";

let db, dao;

beforeAll(async () => {
	db = new Database({
		name: "test-crafter",
		adminEmail: "admin@crafttogether.fr",
		adminNickname: "admin",
		adminPassword: "admin",
		encoding: "utf-8",
	});
	const connection = await db.init(true);
	dao = new CrafterRepository(connection);
});

afterAll(async () => {
	await db.drop();
});

describe("CrafterRepository", () => {
	describe("lecture", () => {
		test("count", async () => {
			assert.equal(await dao.count(), 4);
		});

		test("exists", async () => {
			assert.isTrue(await dao.exists(new Crafter({ id: 2 })));
			assert.isFalse(await dao.exists(new Crafter({ id: 100 })));
			// Un crafter sans id n'a jamais été inséré
			assert.isFalse(await dao.exists(new Crafter({ email: "x@x.fr", nickname: "x" })));
		});

		test("findById", async () => {
			const expected = new Crafter({ id: 2, role: "user", nickname: "morgan" });
			const actual = await dao.findById(2);

			assert.isNotNull(actual);
			assert.isTrue(actual.equals(expected));
			assert.isString(actual.email);
			assert.isNull(await dao.findById(100));
		});

		test("findById ne renvoie jamais le hash du mot de passe", async () => {
			const actual = await dao.findById(2);
			assert.isNull(actual.passwordHash);
		});

		test("findByIdWithPassword renvoie le hash", async () => {
			const actual = await dao.findByIdWithPassword(2);
			assert.isString(actual.passwordHash);
			assert.isNull(await dao.findByIdWithPassword(100));
		});

		test("findAll", async () => {
			const actual = (await dao.findAll()).sort((a, b) => a.id - b.id);
			const expected = [
				new Crafter({ id: 1, role: "admin", nickname: "admin" }),
				new Crafter({ id: 2, role: "user", nickname: "morgan" }),
				new Crafter({ id: 3, role: "user", nickname: "max" }),
				new Crafter({ id: 4, role: "user", nickname: "tom" }),
			];

			// Sans ça, un findAll qui renvoie [] ferait passer le test
			assert.equal(actual.length, expected.length);
			for (let i = 0; i < actual.length; i++) {
				assert.isTrue(actual[i].equals(expected[i]));
				assert.isNull(actual[i].passwordHash);
			}
		});

		test("findByEmail inconnu", async () => {
			assert.isNull(await dao.findByEmail("inconnu@test.fr"));
		});
	});

	describe("écriture", () => {
		/** id du crafter inséré, réutilisé par les tests suivants */
		let insertedId;

		test("insert", async () => {
			const actual = await dao.insert(
				new Crafter({
					email: "ismael@test.fr",
					nickname: "ismael",
					passwordHash: "hash-ismael",
				}),
			);

			assert.isNotNull(actual);
			assert.isNumber(actual.id);
			insertedId = actual.id;

			const expected = new Crafter({
				id: insertedId,
				email: "ismael@test.fr",
				role: "user",
				nickname: "ismael",
			});
			assert.isTrue(actual.equals(expected));
			assert.equal(actual.email, "ismael@test.fr");
			// insert renvoie le crafter via findById : sans le hash
			assert.isNull(actual.passwordHash);
			assert.isTrue(await dao.exists(actual));
			assert.equal(await dao.count(), 5);
		});

		test("insert avec un email déjà utilisé", async () => {
			await expect(
				dao.insert(new Crafter({ email: "ismael@test.fr", nickname: "doublon" })),
			).rejects.toMatchObject({ code: "SQLITE_CONSTRAINT" });
		});

		test("findByEmail renvoie le crafter avec son hash", async () => {
			const actual = await dao.findByEmail("ismael@test.fr");

			assert.isNotNull(actual);
			assert.equal(actual.id, insertedId);
			assert.equal(actual.passwordHash, "hash-ismael");
		});

		test("update", async () => {
			const actual = await dao.update(
				new Crafter({
					id: insertedId,
					email: "ismael@test.fr",
					role: "user",
					nickname: "ismaël",
				}),
			);
			const expected = new Crafter({ id: insertedId, role: "user", nickname: "ismaël" });

			assert.isTrue(actual.equals(expected));
			// On relit en base pour vérifier que la modif est bien enregistrée
			assert.equal((await dao.findById(insertedId)).nickname, "ismaël");
		});

		test("updatePassword", async () => {
			const actual = await dao.updatePassword(insertedId, "nouveau-hash");

			assert.equal(actual.id, insertedId);
			assert.isNull(actual.passwordHash);
			assert.equal(actual.sessionVersion, 1);
			assert.equal((await dao.findByIdWithPassword(insertedId)).passwordHash, "nouveau-hash");
		});

		test("delete", async () => {
			const actual = await dao.delete(new Crafter({ id: insertedId }));
			const expected = new Crafter({ id: insertedId, role: "user", nickname: "ismaël" });

			assert.isTrue(actual.equals(expected));
			assert.isFalse(await dao.exists(new Crafter({ id: insertedId })));
			assert.equal(await dao.count(), 4);
		});

		test("delete d'un crafter inexistant ou sans id", async () => {
			assert.isNull(await dao.delete(new Crafter({ id: insertedId })));
			assert.isNull(await dao.delete(new Crafter({ email: "x@x.fr", nickname: "x" })));
		});
	});
});
