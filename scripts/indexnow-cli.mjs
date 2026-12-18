#!/usr/bin/env node
// Entry point for indexnow.mjs, which holds the logic and its tests.
import { main } from "./indexnow.mjs";

await main(process.argv.slice(2));
