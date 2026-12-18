(function () {
  const config = window.CARD_ADVISOR_CONFIG || {};
  const sessionKey = "card-advisor-session";

  const configured = Boolean(config.supabaseUrl && config.supabaseAnonKey);
  // Shared-origin preview stays guest-only until a dedicated origin and invited accounts are verified.
  const authEnabled = configured && config.betaAuthEnabled === true;
  let session = readSession();
  let refreshing = null;
  let generation = 0;

  function readSession() {
    try {
      localStorage.removeItem(sessionKey); // Retire legacy persistent tokens on this origin.
      if (!authEnabled) { sessionStorage.removeItem(sessionKey); return null; }
      return JSON.parse(sessionStorage.getItem(sessionKey) || "null");
    } catch {
      return null;
    }
  }

  function captureRedirectSession() {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const accessToken = params.get("access_token");
    if (!accessToken) return;
    if (!authEnabled) { history.replaceState(null, "", `${location.pathname}${location.search}`); return; }
    session = {
      accessToken,
      refreshToken: params.get("refresh_token"),
      expiresAt: Date.now() + Number(params.get("expires_in") || 3600) * 1000
    };
    sessionStorage.setItem(sessionKey, JSON.stringify(session));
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
    if (!authEnabled) throw new Error("Account access is not open yet.");
    const redirectTo = config.appUrl || location.href.split("#")[0];
    await request(`/auth/v1/otp?redirect_to=${encodeURIComponent(redirectTo)}`, {
      method: "POST",
      body: JSON.stringify({ email, create_user: false, gotrue_meta_security: {} })
    });
  }

  async function ensureSession() {
    if (!authEnabled || !session?.accessToken) return false;
    if (session.expiresAt > Date.now() + 60000) return true;
    if (!session.refreshToken) { clearSession(); return false; }
    if (!refreshing) refreshing = (async () => {
      const started = generation;
      try {
        const fresh = await request("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: session.refreshToken }) });
        if (started !== generation) return false;
        session = { accessToken: fresh.access_token, refreshToken: fresh.refresh_token, expiresAt: Date.now() + Number(fresh.expires_in || 3600) * 1000 };
        sessionStorage.setItem(sessionKey, JSON.stringify(session));
        return true;
      } catch (error) {
        if (started !== generation) return false;
        if (error.status === 400 || error.status === 401 || error.status === 403) { clearSession(); return false; }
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
      if (error.status === 401 || error.status === 403) { clearSession(); return null; }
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

  function clearSession() {
    generation++;
    session = null;
    localStorage.removeItem(sessionKey);
    sessionStorage.removeItem(sessionKey);
  }

  async function signOut() {
    const pending = session?.accessToken ? request('/auth/v1/logout?scope=local', { method: 'POST' }) : Promise.resolve();
    clearSession();
    try { await pending; return true; } catch { return false; }
  }

  captureRedirectSession();
  window.CardAdvisorBackend = { configured, authEnabled, sendMagicLink, currentUser, loadWallet, loadCatalogueIds, saveWalletCard, removeWalletCard, signOut };
})();
