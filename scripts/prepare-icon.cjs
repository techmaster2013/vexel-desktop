const fs = require("node:fs");
const path = require("node:path");

const assetsDirectory = path.join(__dirname, "../assets");
const pngPath = path.join(assetsDirectory, "favicon.png");
const icoPath = path.join(assetsDirectory, "favicon.ico");

if (!fs.existsSync(pngPath)) {
  throw new Error(`Missing app icon: ${pngPath}`);
}

const png = fs.readFileSync(pngPath);
if (png.length < 24 || png.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
  throw new Error("assets/favicon.png is not a valid PNG image.");
}

const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (!width || !height || width > 256 || height > 256) {
  throw new Error(`Unsupported icon dimensions: ${width}x${height}.`);
}

// Windows Vista and newer support PNG-compressed image data inside an ICO entry.
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // icon resource type
header.writeUInt16LE(1, 4); // image count
header.writeUInt8(width === 256 ? 0 : width, 6);
header.writeUInt8(height === 256 ? 0 : height, 7);
header.writeUInt8(0, 8); // palette colors
header.writeUInt8(0, 9); // reserved
header.writeUInt16LE(1, 10); // color planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(header.length, 18);

fs.writeFileSync(icoPath, Buffer.concat([header, png]));
console.log(`Prepared Windows icon: ${icoPath} (${width}x${height})`);
