#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "../tools/cif.mjs";

function copyRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

const skillsRoot = path.join(REPO_ROOT, "skills");
const agySkillsRoot = path.join(REPO_ROOT, ".agents", "skills");
copyRecursive(skillsRoot, agySkillsRoot);
console.log(`Synced canonical skills from 'skills/' to '.agents/skills/' for workspace discovery.`);
