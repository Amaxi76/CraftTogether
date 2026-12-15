import { vi } from "vitest"

// Aucun mail réel pendant les tests
const sendMail = vi.hoisted(() => vi.fn(async () => {}))
vi.mock("nodemailer", () => ({ default: { createTransport: () => ({ sendMail }) } }))

const { createApp } = await import("../../server.js")

global.sendMail = sendMail
global.app = createApp(global.connection, { logs: false })
