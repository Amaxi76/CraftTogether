import { afterEach, describe, expect, test, vi } from "vitest";
import request from "supertest";

const PASSWORD = "motdepasse123";
let count = 0;

const createCrafter = async () => {
	count += 1;
	const crafter = { email: `joueur${count}@test.fr`, nickname: `joueur${count}` };
	const agent = request.agent(global.app);
	const response = await agent.post("/auth/signup").send({ ...crafter, password: PASSWORD });
	expect(response.status).toBe(201);
	return { agent, ...crafter };
};

const signin = (agent, email, password = PASSWORD) =>
	agent.post("/auth/signin").send({ email, password });

afterEach(() => vi.restoreAllMocks());

describe("auth", () => {
	test("GET /auth/me - non connecté", async () => {
		const response = await request(global.app).get("/auth/me");

		expect(response.status).toBe(401);
		expect(response.body.error).toBeTypeOf("string");
	});

	test("inscription, connexion, session puis déconnexion", async () => {
		const { agent, email, nickname } = await createCrafter();

		const signedIn = await signin(agent, email.toUpperCase());
		expect(signedIn.status).toBe(200);
		expect(signedIn.body.crafter).toMatchObject({ email, nickname, role: "user" });
		expect(signedIn.body.crafter).not.toHaveProperty("passwordHash");

		const me = await agent.get("/auth/me");
		expect(me.status).toBe(200);
		expect(me.body.crafter.email).toBe(email);

		expect((await agent.post("/auth/signout")).status).toBe(200);
		expect((await agent.get("/auth/me")).status).toBe(401);
	});

	test("l'administrateur peut se connecter", async () => {
		const { DB_ADMIN_EMAIL, DB_ADMIN_PASSWORD } = process.env;
		const response = await signin(request(global.app), DB_ADMIN_EMAIL, DB_ADMIN_PASSWORD);

		expect(response.status).toBe(200);
		expect(response.body.crafter.role).toBe("admin");
	});

	test("POST /auth/signin - mauvais mot de passe", async () => {
		const { agent, email } = await createCrafter();
		const response = await signin(agent, email, "mauvais");

		expect(response.status).toBe(401);
		expect(response.body).toEqual({ error: "Identifiants incorrects." });
	});

	test("POST /auth/signup - données invalides", async () => {
		const response = await request(global.app)
			.post("/auth/signup")
			.send({ email: "invalide", nickname: "a", password: "court" });

		expect(response.status).toBe(400);
		expect(Object.keys(response.body.detail)).toEqual(["email", "nickname", "password"]);
	});

	test("POST /auth/signup - email ou pseudo déjà utilisé", async () => {
		const { agent, email, nickname } = await createCrafter();
		const signup = (data) =>
			agent.post("/auth/signup").send({ email, nickname, password: PASSWORD, ...data });

		const sameEmail = await signup({ nickname: "autre-pseudo" });
		expect(sameEmail.status).toBe(409);
		expect(sameEmail.body.error).toBe("Cet email est déjà utilisé.");

		const sameNickname = await signup({ email: "autre@test.fr" });
		expect(sameNickname.status).toBe(409);
		expect(sameNickname.body.error).toBe("Ce pseudo est déjà utilisé.");
	});

	test("JSON invalide", async () => {
		const response = await request(global.app)
			.post("/auth/signin")
			.set("Content-Type", "application/json")
			.send("{");

		expect(response.status).toBe(400);
		expect(response.body).toEqual({ error: "JSON invalide." });
	});

	test("mot de passe oublié puis réinitialisation", async () => {
		const { agent, email } = await createCrafter();
		await signin(agent, email);

		const unknown = await agent
			.post("/auth/forgot-password")
			.send({ email: "inconnu@test.fr" });
		expect(unknown.status).toBe(200);
		expect(global.sendMail).not.toHaveBeenCalled();

		expect((await agent.post("/auth/forgot-password").send({ email })).status).toBe(200);
		expect(global.sendMail).toHaveBeenCalledOnce();
		const [mail] = global.sendMail.mock.calls[0];
		expect(mail.to).toBe(email);
		const [, token] = mail.text.match(
			/http:\/\/front\.test\/reset-password\?token=([a-f0-9]{64})/,
		);

		const reset = () =>
			agent.post("/auth/reset-password").send({ token, password: "nouveaumotdepasse1" });
		expect((await reset()).status).toBe(200);
		expect((await reset()).status).toBe(400); // lien à usage unique

		expect((await agent.get("/auth/me")).status).toBe(401); // anciennes sessions révoquées
		expect((await signin(agent, email)).status).toBe(401);
		expect((await signin(agent, email, "nouveaumotdepasse1")).status).toBe(200);
	});

	test("POST /auth/change-password", async () => {
		const { agent, email } = await createCrafter();
		const change = (oldPassword) =>
			agent
				.post("/auth/change-password")
				.send({ oldPassword, newPassword: "nouveaumotdepasse1" });

		expect((await change(PASSWORD)).status).toBe(401);
		await signin(agent, email);
		expect((await change("mauvais")).status).toBe(400);
		expect((await change(PASSWORD)).status).toBe(200);
		expect((await agent.get("/auth/me")).status).toBe(200);
	});
});
