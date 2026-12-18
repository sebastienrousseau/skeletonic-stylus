#!/usr/bin/env node
// Entry point for check-images.mjs, which holds the logic and its tests.
import { main } from "./check-images.mjs";

process.exitCode = main(process.argv.slice(2));
