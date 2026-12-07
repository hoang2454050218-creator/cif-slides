#!/usr/bin/env node
import path from "node:path";
import { runBrowserQa } from "../../../tools/cif.mjs";

const target = path.resolve(process.argv[2] || "starter");
const { techReport } = runBrowserQa(target);
console.log(JSON.stringify({
  project_id: techReport.project_id,
  hard_gates_passed: techReport.hard_gates_passed,
  technical_score_50: techReport.technical_score_50,
  contact_sheet: "qa/contact-sheet.png"
}, null, 2));
if (!techReport.hard_gates_passed) process.exit(1);
