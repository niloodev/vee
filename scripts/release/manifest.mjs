import { createHash, createPublicKey, verify } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { pathToFileURL } from "node:url";

const PLATFORM = "windows-x86_64";
const KEY_SIZE = 42;
const SIGNATURE_SIZE = 74;
const ID_END = 10;
const KEY_ALGORITHM = "Ed";
const COMMENT = "trusted comment: ";
const ED25519_HEADER = Buffer.from("302a300506032b6570032100", "hex");

/** Node skips what is not base64, such as a line break at the end. The app refuses it. */
const decode = (text = "") => {
  const bytes = Buffer.from(text, "base64");
  return bytes.toString("base64") === text ? bytes : Buffer.alloc(0);
};

const linesOf = (text) => decode(text).toString("utf8").split("\n");

const readKey = (publicKey) => {
  const bytes = decode(linesOf(publicKey)[1]);
  if (
    bytes.length !== KEY_SIZE ||
    bytes.subarray(0, 2).toString() !== KEY_ALGORITHM
  )
    throw new Error("The public key in tauri.conf.json is missing or broken");
  return {
    id: bytes.subarray(2, ID_END),
    key: createPublicKey({
      key: Buffer.concat([ED25519_HEADER, bytes.subarray(ID_END)]),
      format: "der",
      type: "spki",
    }),
  };
};

/** Does what the installed app does before it trusts an installer, and throws where the app would refuse it. */
export const checkSignature = ({ file, signature, publicKey, version }) => {
  const { id, key } = readKey(publicKey);
  const [, signed, trusted = "", global] = linesOf(signature);
  const bytes = decode(signed);
  if (
    bytes.length !== SIGNATURE_SIZE ||
    bytes.subarray(0, 2).toString() !== "ED" ||
    !trusted.startsWith(COMMENT)
  )
    throw new Error("The signature is not one the app can read");
  if (!bytes.subarray(2, ID_END).equals(id))
    throw new Error("The installer was signed with a different key");

  const seal = bytes.subarray(ID_END);
  const digest = createHash("blake2b512").update(file).digest();
  if (!verify(null, digest, key, seal))
    throw new Error("The signature does not belong to this installer");

  const comment = trusted.slice(COMMENT.length);
  const whole = Buffer.concat([seal, Buffer.from(comment)]);
  if (!verify(null, whole, key, decode(global)))
    throw new Error("The comment of the signature was changed");
  if (!comment.split("\t").includes(`version:${version}`))
    throw new Error(`The installer was not signed for version ${version}`);
};

export const buildManifest = ({
  config,
  installer,
  file,
  signature: signatureFile,
  notes,
  date,
}) => {
  const { version, plugins } = config;
  const { pubkey, endpoints } = plugins.updater;
  const signature = signatureFile.trim();
  checkSignature({ file, signature, publicKey: pubkey, version });
  const releases = endpoints[0].replace(/\/latest\/download\/.*$/, "");

  return {
    version,
    notes: notes.trim(),
    pub_date: date.toISOString(),
    platforms: {
      [PLATFORM]: {
        signature,
        url: `${releases}/download/v${version}/${installer}`,
      },
    },
  };
};

const main = ([installer, notes, output]) => {
  if (!output)
    throw new Error("Usage: manifest.mjs <installer> <notes.md> <output>");
  const manifest = buildManifest({
    config: JSON.parse(readFileSync("src-tauri/tauri.conf.json", "utf8")),
    installer: basename(installer),
    file: readFileSync(installer),
    signature: readFileSync(`${installer}.sig`, "utf8"),
    notes: readFileSync(notes, "utf8"),
    date: new Date(),
  });
  writeFileSync(output, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`${output}: ${manifest.version}, signature checked`);
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href)
  main(process.argv.slice(2));
