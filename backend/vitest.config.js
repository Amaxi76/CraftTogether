import { defineConfig } from "vitest/config"

export default defineConfig({
    test: {
        env: {
            SERVER_HOSTNAME: "127.0.0.1",
            SERVER_PORT: "8080",
            LOG_LEVEL: "error",
            DB_NAME: "database-test",
            DB_ADMIN_EMAIL: "admin@crafttogether.fr",
            DB_ADMIN_NICKNAME: "admin",
            DB_ADMIN_PASSWORD: "admin",
            DB_ENCODING: "utf-8",
            DB_REGEN: "true",
            DB_LANG: "fr",
            SECRET_SESSION: "secret-de-test",
            FRONTEND_URL: "http://front.test",
            MAIL_HOST: "127.0.0.1",
            MAIL_PORT: "1",
            MAIL_USER: "test@front.test",
            MAIL_PASSWORD: "test",
            MAIL_FROM: "",
        },
        setupFiles: ["./test/setup.js", "./test/router/setup.js"],
    },
})
