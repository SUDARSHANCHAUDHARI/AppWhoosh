const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const cp = require("child_process");

const realExecFileSync = cp.execFileSync;

// Capture fastlane calls instead of running them
const calls = [];
cp.execFileSync = (file, args) => { calls.push({ file, args }); };
cp.execSync = (cmd) => { throw new Error(`shell string used: ${cmd}`); };

const { deployAndroid } = require("../tools/deploy");

test("deployAndroid passes the AAB path as one argv item, never through a shell", () => {
  process.env.GOOGLE_PLAY_JSON_KEY_PATH = "/tmp/key.json";
  const evil = `/tmp/x".aab"; touch /tmp/pwned; echo "`;
  deployAndroid({ name: "t", android: { package: "com.example.t", metadataPath: "apps/t/metadata/android" } }, evil);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].file, "fastlane");
  const args = calls[0].args;
  assert.equal(args[args.indexOf("--aab") + 1], evil);
});

test("CLI registers the commands defined after the old parse() call", () => {
  const help = realExecFileSync(process.execPath, [path.join(__dirname, "../cli/index.js"), "--help"]).toString();
  assert.match(help, /\breviews\b/);
  assert.match(help, /\bstats\b/);
});
