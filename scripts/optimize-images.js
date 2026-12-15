#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const ROOT_DIR = path.resolve(__dirname, "..");
const ORIGINAL_DIR = path.join(ROOT_DIR, "public", "events", "original");
const OPTIMIZED_DIR = path.join(ROOT_DIR, "public", "events", "optimized");
const SHRINE_DATA_PATH = path.join(
  ROOT_DIR,
  "src",
  "components",
  "Gallery",
  "shrine",
  "shrineData.js"
);

const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const MAX_DIMENSION = 1000;
const WEBP_QUALITY = 80;
const BATCH_SIZE = 5;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function buildAltText(filename) {
  const stem = path.basename(filename, path.extname(filename));
  const cleaned = stem.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  return cleaned ? `Electrothon event — ${cleaned}` : "Electrothon event photograph";
}

function writeGalleryData() {
  const entries = fs.existsSync(OPTIMIZED_DIR)
    ? fs.readdirSync(OPTIMIZED_DIR, { withFileTypes: true })
    : [];

  const seen = new Set();
  const webpFiles = entries
    .filter((entry) => entry.isFile() && path.extname(entry.name).toLowerCase() === ".webp")
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

  const items = [];
  for (const fileName of webpFiles) {
    if (seen.has(fileName)) continue;
    seen.add(fileName);
    items.push({
      id: `opt-${path.basename(fileName, ".webp")}`,
      src: `/events/optimized/${fileName}`,
      alt: buildAltText(fileName),
    });
  }

  if (fs.existsSync(SHRINE_DATA_PATH)) {
    const existing = fs.readFileSync(SHRINE_DATA_PATH, "utf8");
    const serialized = items
      .map(
        (item) =>
          `  {\n    id: ${JSON.stringify(item.id)},\n    src: ${JSON.stringify(
            item.src
          )},\n    alt: ${JSON.stringify(item.alt)},\n  },`
      )
      .join("\n");
    const replacement = `// <optimized-images:start>\nexport const OPTIMIZED_GALLERY_IMAGES = [\n${serialized}\n];\n// <optimized-images:end>`;
    const updated = existing.replace(
      /\/\/ <optimized-images:start>[\s\S]*?\/\/ <optimized-images:end>/,
      replacement
    );
    fs.writeFileSync(SHRINE_DATA_PATH, updated, "utf8");
  }

  return items.length;
}

async function optimizeSingleImage(fileName) {
  const inputPath = path.join(ORIGINAL_DIR, fileName);
  const baseName = path.basename(fileName, path.extname(fileName));
  const outputFileName = `${baseName}.webp`;
  const outputPath = path.join(OPTIMIZED_DIR, outputFileName);

  const originalSize = fs.statSync(inputPath).size;

  await sharp(inputPath)
    .rotate()
    .resize(MAX_DIMENSION, MAX_DIMENSION, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: WEBP_QUALITY })
    .toFile(outputPath);

  const optimizedSize = fs.statSync(outputPath).size;
  const savedBytes = originalSize - optimizedSize;
  const pctSaved = originalSize > 0 ? (savedBytes / originalSize) * 100 : 0;

  console.log(
    `[OK] ${fileName} -> ${outputFileName} | ${formatBytes(originalSize)} -> ${formatBytes(
      optimizedSize
    )} (${pctSaved.toFixed(1)}% saved)`
  );

  return { originalSize, optimizedSize };
}

async function main() {
  fs.mkdirSync(ORIGINAL_DIR, { recursive: true });
  fs.mkdirSync(OPTIMIZED_DIR, { recursive: true });

  const entries = fs.readdirSync(ORIGINAL_DIR, { withFileTypes: true });
  const supportedFiles = [];
  const skippedFiles = [];

  for (const entry of entries) {
    if (!entry.isFile()) {
      skippedFiles.push(`${entry.name} (not a file)`);
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (SUPPORTED_EXTENSIONS.has(ext)) {
      supportedFiles.push(entry.name);
    } else {
      skippedFiles.push(`${entry.name} (unsupported extension "${ext || "none"}")`);
    }
  }

  if (skippedFiles.length > 0) {
    console.log("Skipped unsupported files:");
    for (const skipped of skippedFiles) {
      console.log(`  - ${skipped}`);
    }
    console.log("");
  }

  if (supportedFiles.length === 0) {
    const count = writeGalleryData();
    console.log(
      `No supported images found in public/events/original/. Gallery data updated (${count} optimized image(s)).`
    );
    return;
  }

  console.log(`Optimizing ${supportedFiles.length} image(s) in batches of ${BATCH_SIZE}...\n`);

  let totalOriginal = 0;
  let totalOptimized = 0;
  let processedCount = 0;
  let errorCount = 0;

  for (let i = 0; i < supportedFiles.length; i += BATCH_SIZE) {
    const batch = supportedFiles.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      batch.map(async (fileName) => {
        try {
          return await optimizeSingleImage(fileName);
        } catch (err) {
          errorCount += 1;
          console.error(`[ERROR] Failed to process "${fileName}": ${err.message}`);
          return null;
        }
      })
    );

    for (const res of results) {
      if (res) {
        processedCount += 1;
        totalOriginal += res.originalSize;
        totalOptimized += res.optimizedSize;
      }
    }
  }

  const count = writeGalleryData();
  const totalSaved = totalOriginal - totalOptimized;
  const totalPct = totalOriginal > 0 ? (totalSaved / totalOriginal) * 100 : 0;

  console.log("\n--- Optimization Summary ---");
  console.log(`Processed : ${processedCount} succeeded, ${errorCount} failed`);
  console.log(`Original  : ${formatBytes(totalOriginal)}`);
  console.log(`Optimized : ${formatBytes(totalOptimized)}`);
  console.log(`Saved     : ${formatBytes(totalSaved)} (${totalPct.toFixed(1)}%)`);
  console.log(`Gallery   : ${count} optimized image(s) registered in shrineData.js`);
}

main().catch((err) => {
  console.error("Unexpected optimization error:", err);
  process.exitCode = 1;
});
