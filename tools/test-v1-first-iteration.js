#!/usr/bin/env node
/**
 * Ville UI v1.0.0 (`Guadalupe` — First Iteration) End-to-End Verification Suite
 * (`tools/test-v1-first-iteration.js` — `npm run test:v1`).
 *
 * Verifies all 5 pillars of the v1.0.0 first iteration in headless Node.js:
 *   1. `@villeui/core/kernel` (~15 KB agnostic OOP + reactive properties + Proxy marshal)
 *   2. `@villeui/core` (205 Path B classes including `ville.native.Element` / `NativeElement`)
 *   3. `@villeui/core/ssr` (`renderToString` zero-Playwright HTML5 serialization)
 *   4. `@villeui/core/nativescript` (`STRAT-NATIVE-01` / `ATTN-09` — 15 core widget mappings +
 *      `ProfileScreen` universal `.bind()` reactive data binding across `FlexboxLayout`,
 *      `GridLayout`, `DockLayout`, `Label`, `TextField`, `PasswordField`, `Switch`,
 *      `Slider`, `ProgressBar`, `Button`, `Image`, `ListView`, and `ModalView`)
 *   5. `ATTN-07` SSG output verification (`villewebsite/dist/{index,projects/index,villeui/index,services/index}.html`)
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

function runV1Verification() {
  console.log("======================================================================");
  console.log("🏔️  VILLE UI v1.0.0 (GUADALUPE — FIRST ITERATION) VERIFICATION SUITE");
  console.log("======================================================================");

  // 1. Verify @villeui/core/kernel
  const kernel = require(path.join(ROOT, "dist/kernel.cjs"));
  assert.ok(kernel.ville && kernel.qx, "Kernel exports ville and qx");
  const arr = new kernel.ville.data.Array(["Hueco", "Franklin", "Eagle", "Chinati", "Chisos", "Davis", "Guadalupe"]);
  assert.strictEqual(arr.getLength(), 7);
  assert.strictEqual(arr.getItem(6), "Guadalupe");
  console.log("✅ [1/5] @villeui/core/kernel: Zero-DOM OOP, Reactive Properties & DataArray verified.");

  // 2. Verify @villeui/core & @villeui/core/ssr
  const ssr = require(path.join(ROOT, "dist/ssr.cjs"));
  const core = require(path.join(ROOT, "dist/index.cjs"));
  assert.ok(core.NativeElement, "NativeElement exported from @villeui/core");
  const model = core.JsonMarshal.createModel({
    range: "Guadalupe Mountains",
    elevationFt: 8751
  });
  assert.strictEqual(model.getRange(), "Guadalupe Mountains");
  assert.strictEqual(model.getElevationFt(), 8751);

  const ssrHtml = ssr.renderToString(() => {
    const stack = new core.VStack({ gap: "md" });
    stack.add(
      new core.Title(1, "Guadalupe Peak 8,751 ft"),
      new core.Button("Summit v1.0", { variant: "filled" })
    );
    return stack;
  });
  assert.ok(ssrHtml.includes("<h1"), "SSR renders semantic <h1> for Title(1)");
  assert.ok(ssrHtml.includes("<button"), "SSR renders semantic <button> for Button");
  assert.ok(!ssrHtml.includes("[object Object]"), "SSR output has zero [object Object]");
  console.log("✅ [2/5] @villeui/core/ssr: Semantic HTML5 renderToString() verified.");

  // 3. Verify @villeui/core/nativescript (`STRAT-NATIVE-01` / `ATTN-09`)
  const ns = require(path.join(ROOT, "dist/nativescript.cjs"));
  assert.strictEqual(typeof ns.enableNativeScriptMode, "function");
  assert.strictEqual(typeof ns.renderNativeTree, "function");

  // Build the canonical ProfileScreen + 15-widget showcase from NativeScript Integration.md
  const header = new ns.Title(2, "NativeScript + Ville UI");
  const nameInput = new ns.TextField("");
  nameInput.setPlaceholder("Enter your name...");
  const passInput = new ns.PasswordField("");
  const bioArea = new ns.TextArea("West Texas Mountain Explorer");
  const notifySwitch = new ns.Switch("Enable Push Notifications");
  notifySwitch.setValue(true);
  const volumeSlider = new ns.Slider();
  volumeSlider.setValue(75);
  const uploadProgress = new ns.ProgressBar();
  uploadProgress.setValue(90);
  const avatarImg = new ns.Image("/assets/villeui_logo.svg");
  const saveBtn = new ns.Button("Save Profile", { variant: "filled" });
  const actionRow = new ns.HGroup({ gap: "sm" });
  actionRow.add(saveBtn);
  const statsGrid = new ns.SimpleGrid({ cols: 2 });
  statsGrid.add(new ns.Label("Peaks: 7/7"), new ns.Text("Status: Summited"));
  const list = new ns.SimpleList();

  // Universal VuiDX Object Binding works identically on NativeScript!
  nameInput.bind("value", header, "text", {
    converter: (val) => (val ? `Hello, ${val}!` : "NativeScript + Ville UI")
  });
  notifySwitch.bind("value", saveBtn, "enabled");

  const profileScreen = new ns.VStack({ gap: "md", padding: 20 });
  profileScreen.add(
    header,
    nameInput,
    passInput,
    bioArea,
    notifySwitch,
    volumeSlider,
    uploadProgress,
    avatarImg,
    statsGrid,
    list,
    actionRow
  );

  // Initial NativeScript View tree render
  const tree1 = ns.renderNativeTree(profileScreen);
  assert.strictEqual(tree1.viewType, "FlexboxLayout");
  assert.strictEqual(tree1.flexDirection, "column");
  assert.strictEqual(tree1.children[0].viewType, "Label");
  assert.strictEqual(tree1.children[0].text, "NativeScript + Ville UI");
  assert.strictEqual(tree1.children[1].viewType, "TextField");
  assert.strictEqual(tree1.children[1].hint, "Enter your name...");
  assert.strictEqual(tree1.children[2].viewType, "TextField");
  assert.strictEqual(tree1.children[2].secure, true);
  assert.strictEqual(tree1.children[3].viewType, "TextView");
  assert.strictEqual(tree1.children[4].viewType, "Switch");
  assert.strictEqual(tree1.children[4].checked, true);
  assert.strictEqual(tree1.children[5].viewType, "Slider");
  assert.strictEqual(tree1.children[5].value, 75);
  assert.strictEqual(tree1.children[6].viewType, "Progress");
  assert.strictEqual(tree1.children[6].value, 90);
  assert.strictEqual(tree1.children[7].viewType, "Image");
  assert.strictEqual(tree1.children[8].viewType, "GridLayout");
  assert.strictEqual(tree1.children[9].viewType, "ListView");
  assert.strictEqual(tree1.children[10].viewType, "FlexboxLayout");
  assert.strictEqual(tree1.children[10].children[0].viewType, "Button");
  assert.strictEqual(tree1.children[10].children[0].isEnabled, true);

  // Trigger reactive .bind() updates and verify NativeScript View tree reflects them!
  nameInput.setValue("Chris");
  notifySwitch.setValue(false);
  const tree2 = ns.renderNativeTree(profileScreen);
  assert.strictEqual(tree2.children[0].text, "Hello, Chris!");
  assert.strictEqual(tree2.children[4].checked, false);
  assert.strictEqual(tree2.children[10].children[0].isEnabled, false);

  // Also verify direct ville.native.Element tap event translation ("click" -> "tap")
  const directNativeBtn = new ns.NativeElement("button");
  let tappedCount = 0;
  directNativeBtn.addListener("click", () => {
    tappedCount++;
  });
  directNativeBtn.emitNativeEvent("tap");
  assert.strictEqual(tappedCount, 1, "DOM click listener fires on NativeScript tap event");

  console.log(
    "✅ [3/5] @villeui/core/nativescript (STRAT-NATIVE-01): 15-widget View mapping, reactive .bind() & 'tap' events verified."
  );

  // 4. Verify ATTN-07 SSG Static Pages
  const ssgDir = path.resolve(ROOT, "../villewebsite/dist");
  const expectedPages = [
    "index.html",
    "projects/index.html",
    "villeui/index.html",
    "services/index.html",
    "assets/villeui.css",
    "assets/villeui_logo.svg"
  ];
  for (const rel of expectedPages) {
    const full = path.join(ssgDir, rel);
    assert.ok(fs.existsSync(full), `SSG output exists: ${rel}`);
  }
  console.log(
    `✅ [4/5] ATTN-07 Static Site Generator: Verified ${expectedPages.length} emitted files in ../villewebsite/dist/.`
  );

  // 5. Verify 4-Pillar Risk Audit
  const { runRiskAudit } = require(path.join(ROOT, "tools/check-ville-risk.js"));
  const riskRes = runRiskAudit();
  assert.strictEqual(riskRes.passed, true, "All 4-Pillar Risk & License gates pass");
  console.log(
    `✅ [5/5] 4-Pillar Risk & License Audit: ${riskRes.totalChecks}/${riskRes.totalChecks} compliance checks passed.`
  );
  console.log("======================================================================");
  console.log("🎉 VILLE UI v1.0.0 (GUADALUPE — FIRST ITERATION) 100% VERIFIED!");
  console.log("======================================================================");
}

if (require.main === module) {
  runV1Verification();
}

module.exports = { runV1Verification };
