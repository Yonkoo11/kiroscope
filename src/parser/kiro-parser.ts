import type { AssetKind, ParsedAsset, RepositoryAsset } from "../contracts/types.js";

function assetKind(path: string): AssetKind {
  if (path.startsWith(".kiro/steering/")) return "steering";
  if (path.startsWith(".kiro/skills/")) return "skill";
  if (path === ".kiro/settings/mcp.json") return "mcp";
  if (path.startsWith(".kiro/agents/")) return "agent";
  if (path.startsWith(".kiro/hooks/")) return "hook";
  return "spec";
}

function isMalformedJson(asset: RepositoryAsset): boolean {
  if (!asset.path.endsWith(".json") && !asset.path.endsWith(".kiro.hook")) return false;
  try {
    JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(asset.bytes));
    return false;
  } catch {
    return true;
  }
}

export function parseKiroAssets(assets: RepositoryAsset[]): ParsedAsset[] {
  return assets.map((asset) => ({ ...asset, kind: assetKind(asset.path), malformed: isMalformedJson(asset) }));
}
