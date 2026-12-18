(function () {
  const config = window.CARD_ADVISOR_CONFIG || {};
  const sessionKey = "card-advisor-session";

  const configured = Boolean(config.supabaseUrl && config.supabaseAnonKey);
  let session = readSession();
  let refreshing = null;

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
      const error = new Error(body.msg || body.message || body.error_description || `Request failed (${response.status})`);
      error.status = response.status;
      throw error;
    }
    if (response.status === 204) return null;
    return response.json().catch(() => null);
  }

  async function sendMagicLink(email) {
    const redirectTo = config.appUrl || location.href.split("#")[0];
    await request(`/auth/v1/otp?redirect_to=${encodeURIComponent(redirectTo)}`, {
      method: "POST",
      body: JSON.stringify({ email, create_user: true, gotrue_meta_security: {} })
    });
  }

  async function ensureSession() {
    if (!session?.accessToken) return false;
    if (session.expiresAt > Date.now() + 60000) return true;
    if (!session.refreshToken) { signOut(); return false; }
    if (!refreshing) refreshing = (async () => {
      try {
        const fresh = await request("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: session.refreshToken }) });
        session = { accessToken: fresh.access_token, refreshToken: fresh.refresh_token, expiresAt: Date.now() + Number(fresh.expires_in || 3600) * 1000 };
        localStorage.setItem(sessionKey, JSON.stringify(session));
        return true;
      } catch (error) {
        if (error.status === 400 || error.status === 401 || error.status === 403) { signOut(); return false; }
        throw error;
      } finally { refreshing = null; }
    })();
    return refreshing;
  }

  async function currentUser() {
    if (!await ensureSession()) return null;
    try {
      return await request("/auth/v1/user");
    } catch (error) {
      if (error.status === 401 || error.status === 403) { signOut(); return null; }
      throw error;
    }
  }

  async function loadWallet() {
    if (!await ensureSession()) throw new Error("Sign in before syncing your wallet.");
    return request("/rest/v1/user_wallet_cards?select=card_id,last4,nickname&order=added_at.asc");
  }

  async function loadCatalogueIds() {
    return (await request('/rest/v1/card_products?select=id&is_active=eq.true')).map(card => card.id);
  }

  async function removeWalletCard(cardId) {
    const user = await currentUser();
    if (!user) throw new Error("Sign in before editing your wallet.");
    return request(`/rest/v1/user_wallet_cards?user_id=eq.${encodeURIComponent(user.id)}&card_id=eq.${encodeURIComponent(cardId)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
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
        input_assumptions: { point_value_method: "catalogue_default", merchant_country: result.merchantCountry, accepts_amex: result.acceptsAmex, participating_empire: result.empire, cap_remaining: result.remaining },
        result_snapshot: { cards: result.cards.map(({ id, rewards, minRewards, fxCost, net, minNet, accepted }) => ({ id, rewards, minRewards, fxCost, net, minNet, accepted })) }
      })
    });
  }

  function signOut() {
    session = null;
    localStorage.removeItem(sessionKey);
  }

  captureRedirectSession();
  window.CardAdvisorBackend = { configured, sendMagicLink, currentUser, loadWallet, loadCatalogueIds, saveWalletCard, removeWalletCard, saveRecommendation, signOut };
})();
