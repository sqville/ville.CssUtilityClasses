/**
 * Appearance Settings Tab Page (`villeuiapp.pages.settings.Appearance`).
 *
 * Includes `Light | Dark | System` segmented pill switcher, live 5-Theme selector,
 * and interactive `TabView` Variant preview (`default | outline | pills`).
 */
qx.Class.define("villeuiapp.pages.settings.Appearance", {
  extend: ville.ui.tabview.Page,
  include: [villeuiapp.pages.MPage],

  construct(parentTabView = null) {
    super("Appearance");
    this.setLayout(new ville.ui.layout.VBox(14));
    this.setPageTitle("Appearance settings");

    const store = villeuiapp.data.LocalData.getInstance();

    const title = new ville.ui.typography.Title(3, "Appearance settings");
    title.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });
    const sub = new ville.ui.typography.Text(
      "Update the appearance settings for your account"
    );
    sub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });

    const segmentedBar = new ville.ui.core.Box("div");
    segmentedBar.addClass("wtx-segmented-group");

    const btnLight = new ville.ui.form.Button("Light", "SUN");
    btnLight.setSize("sm");
    const btnDark = new ville.ui.form.Button("Dark", "MOON");
    btnDark.setSize("sm");
    const btnSystem = new ville.ui.form.Button("System", "MONITOR");
    btnSystem.setSize("sm");

    const syncModeButtons = () => {
      const mode = store.getAppearanceMode();
      btnLight.setVariant(mode === "light" ? "filled" : "subtle");
      btnDark.setVariant(mode === "dark" ? "filled" : "subtle");
      btnSystem.setVariant(mode === "system" ? "filled" : "subtle");
    };

    btnLight.addListener("execute", () => {
      store.setAppearanceMode("light");
      syncModeButtons();
    });
    btnDark.addListener("execute", () => {
      store.setAppearanceMode("dark");
      syncModeButtons();
    });
    btnSystem.addListener("execute", () => {
      store.setAppearanceMode("system");
      syncModeButtons();
    });
    syncModeButtons();

    segmentedBar.add(btnLight, btnDark, btnSystem);

    // 7-Theme Selector
    const vendorTitle = new ville.ui.typography.Title(4, "Ville UI CSS Theme Engine (7-Theme Roster)");
    vendorTitle.setStyles({
      fontSize: "0.95rem",
      fontWeight: "600",
      margin: "1rem 0 0"
    });
    const vendorSub = new ville.ui.typography.Text(
      "Switch live across all 7 Ville UI 1.0 CSS theme architectures (saved to localStorage)"
    );
    vendorSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.82rem" });

    const vendorSelect = new ville.ui.form.NativeSelect([
      {
        group: "Ville UI 1.0 Theme Roster",
        items: [
          { label: "Ville Default (Hero-Inspired Flagship Green)", value: "ville" },
          { label: "Microsoft Fluent 2 (with STRAT-EXC-01 Focus Line)", value: "fluent" },
          { label: "IBM Carbon v11 (g10 / g100 Design System)", value: "carbon" },
          { label: "Material UI v9 (MUI Elevation & Outlined Design)", value: "mui" },
          { label: "Mantine v8/v9 Theme", value: "mantine" },
          { label: "Obsidian Desktop Theme", value: "obsidian" },
          { label: "shadcn/ui OKLCH Theme", value: "shadcn" }
        ]
      }
    ]);
    vendorSelect.setValue(store.getVendorTheme());
    vendorSelect.addListener("changeValue", (e) => {
      const val = e.getData();
      if (val) {
        store.setVendorTheme(val);
      }
    });

    // TabView Variant Selector (`default` | `outline` | `pills`)
    const tabVariantTitle = new ville.ui.typography.Title(
      4,
      "TabView Button Variant (Default · Outline · Pills)"
    );
    tabVariantTitle.setStyles({
      fontSize: "0.95rem",
      fontWeight: "600",
      margin: "1rem 0 0"
    });
    const tabVariantSub = new ville.ui.typography.Text(
      "Test all 3 Mantine-inspired TabView button variants live on this vertical Settings TabView"
    );
    tabVariantSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.82rem" });

    const variantBar = new ville.ui.core.Box("div");
    variantBar.addClass("wtx-segmented-group");

    const btnVarPills = new ville.ui.form.Button("Pills");
    btnVarPills.setSize("xs");
    btnVarPills.setVariant("filled");

    const btnVarDefault = new ville.ui.form.Button("Default (Indicator)");
    btnVarDefault.setSize("xs");
    btnVarDefault.setVariant("subtle");

    const btnVarOutline = new ville.ui.form.Button("Outline");
    btnVarOutline.setSize("xs");
    btnVarOutline.setVariant("subtle");

    const setTabVariant = (v) => {
      if (parentTabView && typeof parentTabView.setVariant === "function") {
        parentTabView.setVariant(v);
      }
      btnVarPills.setVariant(v === "pills" ? "filled" : "subtle");
      btnVarDefault.setVariant(v === "default" ? "filled" : "subtle");
      btnVarOutline.setVariant(v === "outline" ? "filled" : "subtle");
    };

    btnVarPills.addListener("execute", () => setTabVariant("pills"));
    btnVarDefault.addListener("execute", () => setTabVariant("default"));
    btnVarOutline.addListener("execute", () => setTabVariant("outline"));

    variantBar.add(btnVarPills, btnVarDefault, btnVarOutline);

    this.add(
      title,
      sub,
      segmentedBar,
      vendorTitle,
      vendorSub,
      vendorSelect,
      tabVariantTitle,
      tabVariantSub,
      variantBar
    );
  }
});
