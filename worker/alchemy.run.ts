import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import { adopt } from "alchemy/AdoptPolicy";
import { protect } from "alchemy/RemovalPolicy";
import * as Effect from "effect/Effect";

export default Alchemy.Stack(
	"yasumi-calendar",
	{
		providers: Cloudflare.providers(),
		state: Cloudflare.state(),
	},
	Effect.gen(function* () {
		const kv = yield* Cloudflare.KV.Namespace("CalendarKv", {
			title: "CALENDAR_KV",
		}).pipe(adopt(true), protect());

		const worker = yield* Cloudflare.Worker("Worker", {
			name: "yasumi-calendar",
			main: "./src/index.ts",
			compatibility: { date: "2026-08-27" },
			domain: "yasumi.ojoxux.com",
			workersDev: false,
			env: { CALENDAR_KV: kv },
			observability: { enabled: false },
		});

		return { url: worker.url };
	}),
);
