const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_KEY = process.env.REACT_APP_SUPABASE_KEY;
const SESSION_STORAGE_KEY =
  process.env.REACT_APP_SESSION_STORAGE_KEY || "nsbd_supabase_session";

const assertSupabaseConfig = () => {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error(
      "Missing Supabase configuration. Ensure REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_KEY are set in your environment."
    );
  }
};

// Active Auth state change listeners
const authListeners = new Set();

const notifyAuthListeners = (event, session) => {
  authListeners.forEach((callback) => {
    try {
      callback(event, session);
    } catch (e) {
      console.error("Auth listener error:", e);
    }
  });
};

export const getStoredSession = () => {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);

    // Clear expired sessions automatically
    if (
      session?.expires_at &&
      typeof session.expires_at === "number" &&
      session.expires_at * 1000 <= Date.now()
    ) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }

    return session;
  } catch (e) {
    return null;
  }
};

export const setStoredSession = (session) => {
  if (session) {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }
};

const getAuthHeaders = () => {
  assertSupabaseConfig();
  const session = getStoredSession();
  const token = session?.access_token || SUPABASE_KEY;
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

/**
 * Fetch all cakes from Supabase cakes_content table
 */
export const fetchCakesFromSupabase = async () => {
  try {
    assertSupabaseConfig();
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/cakes_content?select=*&order=id.asc`,
      {
        method: "GET",
        headers: getAuthHeaders(),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      console.error("Supabase fetch error:", res.status, errText);
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Supabase client fetch exception:", err);
    return [];
  }
};

/**
 * Save / Update a single cake in Supabase
 */
export const saveCakeToSupabase = async (cake) => {
  assertSupabaseConfig();
  const { isNew, ...cleanCake } = cake;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/cakes_content`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      Prefer: "resolution=merge-duplicates,return=representation",
    },
    body: JSON.stringify(cleanCake),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Supabase save error:", res.status, errText);
    throw new Error(`Failed to save cake: ${errText}`);
  }

  const data = await res.json();
  return Array.isArray(data) ? data[0] : data;
};

/**
 * Insert a newly created cake into Supabase
 */
export const insertCakeToSupabase = async (cake) => {
  assertSupabaseConfig();
  const { isNew, ...cleanCake } = cake;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/cakes_content`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      Prefer: "return=representation",
    },
    body: JSON.stringify(cleanCake),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Supabase insert error:", res.status, errText);
    throw new Error(`Failed to insert cake: ${errText}`);
  }

  const data = await res.json();
  return Array.isArray(data) ? data[0] : data;
};

/**
 * Delete a cake by ID from Supabase
 */
export const deleteCakeFromSupabase = async (cakeId) => {
  assertSupabaseConfig();
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/cakes_content?id=eq.${encodeURIComponent(cakeId)}`,
    {
      method: "DELETE",
      headers: {
        ...getAuthHeaders(),
        Prefer: "return=representation",
      },
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    console.error("Supabase delete error:", res.status, errText);
    throw new Error(`Failed to delete cake: ${errText}`);
  }

  const data = await res.json();
  return data;
};

/**
 * Sign in using Supabase Auth
 */
export const signInAdmin = async (email, password) => {
  try {
    assertSupabaseConfig();
    const res = await fetch(
      `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return {
        data: null,
        error: {
          message:
            err.error_description ||
            err.message ||
            "Invalid email or password credentials",
        },
      };
    }

    const session = await res.json();
    setStoredSession(session);
    notifyAuthListeners("SIGNED_IN", session);
    return { data: { session, user: session.user }, error: null };
  } catch (err) {
    return {
      data: null,
      error: { message: err.message || "Network error during login" },
    };
  }
};

/**
 * Sign out from Supabase Auth (revokes session token server-side when possible)
 */
export const signOutAdmin = async () => {
  const session = getStoredSession();
  if (session?.access_token && SUPABASE_URL && SUPABASE_KEY) {
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${session.access_token}`,
        },
      });
    } catch (err) {
      console.error("Supabase logout request failed:", err);
    }
  }
  setStoredSession(null);
  notifyAuthListeners("SIGNED_OUT", null);
  return { error: null };
};

/**
 * Get active session
 */
export const getAdminSession = async () => {
  const session = getStoredSession();
  return { data: { session } };
};

/**
 * Supabase client interface for backward compatibility
 */
export const supabase = {
  auth: {
    signInWithPassword: ({ email, password }) => signInAdmin(email, password),
    signOut: () => signOutAdmin(),
    getSession: () => getAdminSession(),
    onAuthStateChange: (callback) => {
      authListeners.add(callback);
      return {
        data: {
          subscription: {
            unsubscribe: () => authListeners.delete(callback),
          },
        },
      };
    },
  },
  from: () => ({
    select: () => ({
      order: () => fetchCakesFromSupabase(),
    }),
  }),
};
