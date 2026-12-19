#!/usr/bin/env node
// knxproj-stats v1.2.0 (MIT) - Local ETS4/ETS5/ETS6 .knxproj archive structure counter
import fs from "node:fs";
import zlib from "node:zlib";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node knxproj-stats.mjs <project.knxproj> [--json]");
  process.exit(1);
}

const buf = fs.readFileSync(file);
let pos = 0;
let entries = 0;
let encryptedInner = false;
let xmlCorpus = "";

while (pos + 30 <= buf.length) {
  if (buf.readUInt32LE(pos) !== 0x04034b50) { pos++; continue; }
  const flags = buf.readUInt16LE(pos + 6);
  const method = buf.readUInt16LE(pos + 8);
  const compSize = buf.readUInt32LE(pos + 18);
  const nameLen = buf.readUInt16LE(pos + 26);
  const extraLen = buf.readUInt16LE(pos + 28);
  const name = buf.subarray(pos + 30, pos + 30 + nameLen).toString("utf8");
  const dataStart = pos + 30 + nameLen + extraLen;
  const slice = buf.subarray(dataStart, dataStart + compSize);
  entries++;
  if ((flags & 1) !== 0 || method === 99 || /^P-[0-9A-Fa-f]+\.zip$/i.test(name)) {
    encryptedInner = true;
  }
  if (/0\.xml$|project\.xml$/i.test(name) && !((flags & 1) !== 0 || method === 99)) {
    try {
      const raw = method === 8 ? zlib.inflateRawSync(slice) : slice;
      xmlCorpus += raw.toString("utf8");
    } catch {}
  }
  pos = dataStart + compSize;
}

const summary = {
  archive: file,
  zip_entries: entries,
  password_protected_inner_zip: encryptedInner,
  device_instances: (xmlCorpus.match(/<DeviceInstance\b/g) || []).length,
  group_addresses: (xmlCorpus.match(/<GroupAddress\b/g) || []).length,
  tp1_segments: (xmlCorpus.match(/MediumTypeRefId="MT-0"/g) || []).length
};

console.log(JSON.stringify(summary, null, 2));
