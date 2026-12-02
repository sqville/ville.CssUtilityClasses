/**
 * Login Page (`villeuiapp.pages.auth.Login`).
 *
 * Uses `villeuiapp.components.LogoAnchor` (clicking logo returns to Welcome page)
 * and `ville.ui.form.Form` + `villeuiapp.components.form.renderer.LoginForm`.
 */
qx.Class.define("villeuiapp.pages.auth.Login", {
  extend: ville.ui.core.Box,
  include: [villeuiapp.pages.MPage],

  construct() {
    super("section");
    this.addClass("wtx-auth-view");
    this.setPageTitle("Log in");

    const store = villeuiapp.data.LocalData.getInstance();

    const card = new ville.ui.core.Box("div");
    card.addClass("wtx-auth-card");

    const header = new ville.ui.core.Box("div");
    header.addClass("wtx-auth-header");

    const logoAnchor = new villeuiapp.components.LogoAnchor(null, "auth");
    logoAnchor.addListener("navigateWelcome", () => {
      this.requestNavigation("welcome");
    });

    const title = new ville.ui.typography.Title(1, "Log in to your account");
    title.setStyles({ fontSize: "1.35rem", fontWeight: "600", margin: "0" });

    const subtitle = new ville.ui.typography.Text(
      "Enter your email and password below to log in"
    );
    subtitle.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.875rem" });

    header.add(logoAnchor, title, subtitle);

    // Build Form using ville.ui.form.Form + villeuiapp.components.form.renderer.LoginForm
    const form = new ville.ui.form.Form();

    const emailField = new ville.ui.form.TextField(store.getUserEmail());
    emailField.setPlaceholder("email@example.com");
    form.add(
      emailField,
      "Email address",
      ville.ui.form.Validator.string().required().email(),
      "email"
    );

    const forgotLink = new ville.ui.navigation.Anchor("Forgot your password?", "button");
    forgotLink.setStyles({
      fontSize: "0.82rem",
      color: "var(--wtx-text-secondary)",
      textDecoration: "underline"
    });

    const forgotHint = new ville.ui.typography.Text("");
    forgotHint.addClass("wtx-theme-accent-text");
    forgotHint.exclude();

    forgotLink.addListener("click", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      forgotHint.setText(
        "Local demo account ready — click 'Log in' below with wtxmnts@villeui.com."
      );
      forgotHint.show();
    });

    const passwordField = new ville.ui.form.PasswordField("westtexas30");
    passwordField.setPlaceholder("Password");
    form.add(
      passwordField,
      "Password",
      ville.ui.form.Validator.string().required().min(4),
      "password",
      null,
      { rightAccessory: forgotLink }
    );

    const rememberChk = new ville.ui.form.CheckBox("Remember me");
    rememberChk.setValue(true);
    form.add(rememberChk, "Remember me", null, "remember");

    const btnLogin = new ville.ui.form.Button("Log in");
    btnLogin.setVariant("filled");
    btnLogin.addListener("execute", () => {
      form.submit();
    });
    form.addButton(btnLogin, { type: "submit" });

    form.addListener("submit", (e) => {
      const data = e.getData() || {};
      if (data.email) {
        store.updateUserProfile(store.getUserName(), data.email);
      }
      this.requestNavigation("app-dashboard");
    });

    const renderedForm = new villeuiapp.components.form.renderer.LoginForm(form);

    const footer = new ville.ui.core.Box("div");
    footer.addClass("wtx-auth-footer");
    const footerLbl = new ville.ui.basic.Label("Don't have an account?");
    const signUpLink = new ville.ui.navigation.Anchor("Sign up", "button");
    signUpLink.setStyles({
      color: "var(--wtx-text-primary)",
      textDecoration: "underline",
      fontWeight: "500"
    });
    signUpLink.addListener("click", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      this.requestNavigation("register");
    });
    footer.add(footerLbl, signUpLink);

    card.add(header, renderedForm, forgotHint, footer);
    this.add(card);
  }
});
