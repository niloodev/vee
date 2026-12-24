// @vitest-environment node
import { describe, expect, it } from "vitest";

import { buildManifest } from "./manifest.mjs";

/* Signed once by the Tauri CLI with a key made for this test and thrown away. */
const PUBLIC_KEY =
  "dW50cnVzdGVkIGNvbW1lbnQ6IG1pbmlzaWduIHB1YmxpYyBrZXk6IDEzRUI5RkJEMDcwNkY5QTIKUldTaStRWUh2Wi9yRTZFVnpGZEYrK1VpY3QwbkpTbVpFWWdscDZLZ2ppRG9Jb0dDdXFGLy91eTkK";
const SIGNATURE =
  "dW50cnVzdGVkIGNvbW1lbnQ6IHNpZ25hdHVyZSBmcm9tIHRhdXJpIHNlY3JldCBrZXkKUlVTaStRWUh2Wi9yRTJNYlg0SEZQOHZNNUJ1RURWc3JLRWlHVHJhREwrZTJsZFFDZDYyS2drVUI1R3lsaVBlU3Ara09vVWVqV0xwOEY1Q1MwdkdHUG1QSEVjWWV1QkZ4eGdJPQp0cnVzdGVkIGNvbW1lbnQ6IHRpbWVzdGFtcDoxNzk4MDgwMDQyCWZpbGU6VmVlLmV4ZQl2ZXJzaW9uOjkuOS45CjMvbVlOS2lqMHIrc2s3S3UwUC8wRmN1M1BmZVNLU2E2WE16ZnUrYjJmMDFUL05ZS3hObHNoUU9qNVFyanZhR05CemN6aVo1YmhMNXVjQmRIVTVRREF3PT0K";
const OTHER_KEY =
  "dW50cnVzdGVkIGNvbW1lbnQ6IG1pbmlzaWduIHB1YmxpYyBrZXk6IDU1ODA5NkNFQzU0OTEzRDEKUldUUkUwbkZ6cGFBVlVrVFFMdlFlclhhcFRhdUlENWJ0eXB6ZGNtS3BIWmt6aVI3N3RDeEJEcVEK";
const file = Buffer.from("vee test installer\n");

const build = (changes = {}, updater = {}, version = "9.9.9") =>
  buildManifest({
    config: {
      version,
      plugins: {
        updater: {
          pubkey: PUBLIC_KEY,
          endpoints: [
            "https://github.com/niloodev/vee/releases/latest/download/latest.json",
          ],
          ...updater,
        },
      },
    },
    installer: "Vee_9.9.9_x64-setup.exe",
    file,
    signature: SIGNATURE,
    notes: "\n### Added\n\n- Menus.\n",
    date: new Date("2026-12-23T12:00:00Z"),
    ...changes,
  });

const edited = (change) =>
  Buffer.from(
    change(Buffer.from(SIGNATURE, "base64").toString("utf8")),
  ).toString("base64");

describe("the update manifest", () => {
  it("points to the installer of its own version", () => {
    expect(build()).toEqual({
      version: "9.9.9",
      notes: "### Added\n\n- Menus.",
      pub_date: "2026-12-23T12:00:00.000Z",
      platforms: {
        "windows-x86_64": {
          signature: SIGNATURE,
          url: "https://github.com/niloodev/vee/releases/download/v9.9.9/Vee_9.9.9_x64-setup.exe",
        },
      },
    });
  });

  it("refuses a file that is not the signed one", () => {
    expect(() => build({ file: Buffer.from("something else") })).toThrow(
      "does not belong",
    );
  });

  it("refuses a missing key and a key that is not the one of the app", () => {
    expect(() => build({}, { pubkey: "" })).toThrow("missing or broken");
    expect(() => build({}, { pubkey: OTHER_KEY })).toThrow("different key");
  });

  it("refuses a key that only looks right, as the app does", () => {
    const [comment, key] = Buffer.from(PUBLIC_KEY, "base64")
      .toString("utf8")
      .split("\n");
    const keyOf = (line) =>
      Buffer.from(`${comment}\n${line}\n`).toString("base64");
    expect(keyOf(key)).toBe(PUBLIC_KEY);

    for (const pubkey of [
      `${PUBLIC_KEY}\n`,
      `${PUBLIC_KEY} `,
      `${PUBLIC_KEY.slice(0, 40)}\r\n${PUBLIC_KEY.slice(40)}`,
      keyOf(`${key} `),
      keyOf(key.replace(/^RW/, "RX")),
    ])
      expect(() => build({}, { pubkey })).toThrow("missing or broken");
  });

  it("takes the line break that ends the signature file", () => {
    expect(build({ signature: `${SIGNATURE}\n` })).toEqual(build());
  });

  it("refuses a comment without its label", () => {
    const signature = edited((text) =>
      text.replace("\ntrusted comment: ", "\n"),
    );

    expect(() => build({ signature })).toThrow("can read");
  });

  it("refuses a signature made for another version", () => {
    expect(() => build({}, {}, "9.9.10")).toThrow("not signed for version");
  });

  it("refuses a version written into the comment afterwards", () => {
    const signature = edited((text) => text.replace("9.9.9", "9.9.10"));

    expect(() => build({ signature }, {}, "9.9.10")).toThrow("was changed");
  });

  it("refuses an empty signature", () => {
    expect(() => build({ signature: "" })).toThrow("can read");
  });
});
