import session from "express-session";
import connectSqlite3 from "connect-sqlite3";

const SQLiteStore = connectSqlite3(session);

const SEVEN_DAY = 7 * 24 * 3600 * 1000;

const SESSION_COOKIE_NAME = "craft.sid";
const SESSION_COOKIE_OPTIONS = {
	path: "/",
	sameSite: "lax",
	httpOnly: true,
	secure: process.env.NODE_ENV === "production",
	maxAge: SEVEN_DAY,
};

function createSessionMiddleware() {
	const secret = process.env.SECRET_SESSION;
	if (!secret) {
		throw new Error("SECRET_SESSION est manquant dans la configuration du serveur.");
	}

	return session({
		store: new SQLiteStore({
			db: process.env.NODE_ENV === "test" ? ":memory:" : "sessions.sqlite",
			dir: "./data",
		}),
		name: SESSION_COOKIE_NAME,
		secret,
		resave: false,
		saveUninitialized: false,
		cookie: SESSION_COOKIE_OPTIONS,
	});
}

export { SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS, createSessionMiddleware };
