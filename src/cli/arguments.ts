import type { Surface } from "../contracts/types.js";
import { usageFailure } from "./errors.js";

export type CliRequest =
  | { command: "help" }
  | { command: "scan"; root: string; surfaces: Surface[]; output?: string; json: boolean }
  | { command: "replay"; bundlePath: string; json: boolean };

const SURFACES = new Set<Surface>(["ide", "cli", "web", "mobile"]);

function parseScan(args: string[]): CliRequest {
  const root = args.shift();
  if (root === undefined || root.startsWith("--")) throw usageFailure("scan requires one repository root");
  const surfaces: Surface[] = [];
  let output: string | undefined;
  let json = false;
  while (args.length > 0) {
    const flag = args.shift();
    if (flag === "--surface") {
      const surface = args.shift() as Surface | undefined;
      if (surface === undefined || !SURFACES.has(surface))
        throw usageFailure("--surface must be ide, cli, web, or mobile");
      surfaces.push(surface);
    } else if (flag === "--output") {
      output = args.shift();
      if (output === undefined) throw usageFailure("--output requires a file path");
    } else if (flag === "--json") json = true;
    else throw usageFailure(`Unknown scan argument: ${flag ?? ""}`);
  }
  const selected = [...new Set(surfaces.length > 0 ? surfaces : ["web", "mobile"])] as Surface[];
  return output === undefined
    ? { command: "scan", root, surfaces: selected, json }
    : { command: "scan", root, surfaces: selected, output, json };
}

function parseReplay(args: string[]): CliRequest {
  const bundlePath = args.shift();
  if (bundlePath === undefined || bundlePath.startsWith("--"))
    throw usageFailure("replay requires one evidence bundle path");
  let json = false;
  for (const flag of args) {
    if (flag === "--json") json = true;
    else throw usageFailure(`Unknown replay argument: ${flag}`);
  }
  return { command: "replay", bundlePath, json };
}

export function parseArguments(argv: string[]): CliRequest {
  const [command, ...args] = argv;
  if (command === undefined || command === "--help" || command === "-h" || command === "help")
    return { command: "help" };
  if (command === "scan") return parseScan(args);
  if (command === "replay") return parseReplay(args);
  throw usageFailure(`Unknown command: ${command}`);
}
