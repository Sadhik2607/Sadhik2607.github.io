(function () {
  const config = window.CARD_ADVISOR_CONFIG || {};
  const sessionKey = "card-advisor-session";

  const configured = Boolean(config.supabaseUrl && config.supabaseAnonKey);
  let session = readSession();

  function readSession() {
    try {
      return JSON.parse(localStorage.getItem(sessionKey) || "null");
    } catch {
      return null;
    }
  }

  function captureRedirectSession() {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const accessToken = params.get("access_token");
    if (!accessToken) return;
    session = {
      accessToken,
      refreshToken: params.get("refresh_token"),
      expiresAt: Date.now() + Number(params.get("expires_in") || 3600) * 1000
    };
    localStorage.setItem(sessionKey, JSON.stringify(session));
    history.replaceState(null, "", `${location.pathname}${location.search}`);
  }

  async function request(path, options = {}) {
    if (!configured) throw new Error("Supabase is not configured yet.");
    const headers = {
      apikey: config.supabaseAnonKey,
      "Content-Type": "application/json",
      ...options.headers
    };
    if (session?.accessToken) headers.Authorization = `Bearer ${session.accessToken}`;
    const response = await fetch(`${config.supabaseUrl}${path}`, { ...options, headers });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.msg || body.message || body.error_description || `Request failed (${response.status})`);
    }
    if (response.status === 204) return null;
    return response.json().catch(() => null);
  }

  async function sendMagicLink(email) {
    const redirectTo = config.appUrl || location.href.split("#")[0];
    await request("/auth/v1/otp", {
      method: "POST",
      body: JSON.stringify({ email, create_user: true, gotrue_meta_security: {}, options: { email_redirect_to: redirectTo } })
    });
  }

  async function currentUser() {
    if (!session?.accessToken) return null;
    try {
      return await request("/auth/v1/user");
    } catch {
      signOut();
      return null;
    }
  }

  async function loadWallet() {
    return request("/rest/v1/user_wallet_cards?select=card_id,last4,nickname&order=added_at.asc");
  }

  async function saveWalletCard(card) {
    const user = await currentUser();
    if (!user) throw new Error("Sign in before syncing your wallet.");
    return request("/rest/v1/user_wallet_cards?on_conflict=user_id,card_id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify({ user_id: user.id, card_id: card.cardId, last4: /^\d{4}$/.test(card.last4 || "") ? card.last4 : null })
    });
  }

  async function saveRecommendation(result) {
    const user = await currentUser();
    if (!user) return null;
    return request("/rest/v1/recommendation_runs", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        user_id: user.id,
        amount_cad: result.amount,
        category: result.category,
        foreign_currency: result.foreignCurrency,
        input_assumptions: { point_value_method: "catalogue_default" },
        result_snapshot: result
      })
    });
  }

  function signOut() {
    session = null;
    localStorage.removeItem(sessionKey);
  }

  captureRedirectSession();
  window.CardAdvisorBackend = { configured, sendMagicLink, currentUser, loadWallet, saveWalletCard, saveRecommendation, signOut };
})();
