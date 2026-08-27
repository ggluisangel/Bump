import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;
const REMOTE_BACKEND = (process.env.REMOTE_BACKEND || process.env.BACKEND_URL || "http://18.188.208.45:9000").replace(/\/+$/, "");

// Support up to 15mb payload for photo uploads and rich JSON payloads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Enable CORS for direct client interactions
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization, x-user-email, x-admin-email, x-admin-user-id");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// ----------------------------------------------------
// DATABASE PERSISTENCE (data/lovvi-db.json)
// ----------------------------------------------------
const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "lovvi-db.json");

interface DBUser {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: string;
  city: string;
  occupation: string;
  bio: string;
  photos: string[];
  interests: string[];
  relationshipGoal: string;
  latitude: number;
  longitude: number;
  verified: boolean;
  bannedFromDiscover?: boolean;
  isGold?: boolean;
  createdAt: string;
  likesCount?: number;
  boostsCount?: number;
  height?: string;
  zodiac?: string;
  languages?: string[];
  flagEmoji?: string;
  country?: string;
  countryCode?: string;
}

interface DBAccount {
  userId: string;
  email: string;
  passwordHash: string;
  token: string;
  createdAt: string;
}

interface DBLikeRecord {
  id: string;
  userId: string;
  targetId: string;
  direction: 'left' | 'right' | 'up';
  isSuperLike: boolean;
  createdAt: string;
}

interface DBMatch {
  id: string;
  users: [string, string];
  createdAt: string;
  isSuperMatch?: boolean;
}

interface DBMessage {
  id: string;
  senderId: string;
  senderName?: string;
  text: string;
  type?: string;
  timestamp: string;
  isMine?: boolean;
  status?: 'sent' | 'delivered' | 'read';
}

interface DBConversation {
  id: string;
  participants: [string, string];
  matchedAt: string;
  unread: boolean;
  unreadCount?: number;
  isSuperMatch?: boolean;
  lastMessage?: string;
  lastMessageTime?: string;
  messages: DBMessage[];
}

interface DBReport {
  id: string;
  reporterUserId: string;
  reportedUserId: string;
  reason: string;
  status: 'pending' | 'reviewed' | 'dismissed';
  createdAt: string;
}

interface DBVisit {
  id: string;
  visitorId: string;
  visitedId: string;
  createdAt: string;
}

interface LovviDatabase {
  accounts: DBAccount[];
  users: DBUser[];
  likes: DBLikeRecord[];
  matches: DBMatch[];
  conversations: DBConversation[];
  reports: DBReport[];
  visits: DBVisit[];
  activeBoostUntil: string | null;
}

function loadDB(): LovviDatabase {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading database file:", err);
  }

  const defaultDB: LovviDatabase = {
    accounts: [],
    users: [],
    likes: [],
    matches: [],
    conversations: [],
    reports: [],
    visits: [],
    activeBoostUntil: null,
  };

  saveDB(defaultDB);
  return defaultDB;
}

function saveDB(data: LovviDatabase) {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving database file:", err);
  }
}

// Haversine Distance Calculation in Kilometers
function calculateDistanceKm(lat1?: number, lon1?: number, lat2?: number, lon2?: number): number {
  if (lat1 === undefined || lon1 === undefined || lat2 === undefined || lon2 === undefined) {
    return 0;
  }
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// Auth Helper
function getAuthUser(req: express.Request, db: LovviDatabase): DBUser | null {
  const authHeader = req.headers.authorization;
  const customEmail = req.headers["x-user-email"] as string;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.replace("Bearer ", "").trim();
    const account = db.accounts.find((a) => a.token === token);
    if (account) {
      const user = db.users.find((u) => u.id === account.userId);
      if (user) return user;
    }
  }

  if (customEmail) {
    const user = db.users.find((u) => u.email.toLowerCase() === customEmail.toLowerCase());
    if (user) return user;
  }

  return null;
}

// Lazy Gemini Client
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return aiClient;
}

// ====================================================
// PROXY-FIRST MIDDLEWARE TO REAL REMOTE BACKEND
// ====================================================
app.use("/api", async (req, res, next) => {
  // Let AI chat assistant endpoints be handled locally
  if (req.path.startsWith("/chat/ai-reply") || req.path.startsWith("/chat/icebreaker")) {
    return next();
  }

  const targetUrl = `${REMOTE_BACKEND}${req.originalUrl}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1200);

  try {
    const headers: Record<string, string> = {};
    if (req.headers["content-type"]) headers["Content-Type"] = req.headers["content-type"] as string;
    if (req.headers.authorization) headers["Authorization"] = req.headers.authorization;
    if (req.headers["x-admin-email"]) headers["x-admin-email"] = req.headers["x-admin-email"] as string;
    if (req.headers["x-admin-user-id"]) headers["x-admin-user-id"] = req.headers["x-admin-user-id"] as string;
    if (req.headers["x-user-email"]) headers["x-user-email"] = req.headers["x-user-email"] as string;

    const fetchOptions: RequestInit = {
      method: req.method,
      headers,
      signal: controller.signal,
    };

    if (req.method !== "GET" && req.method !== "HEAD" && req.body && Object.keys(req.body).length > 0) {
      fetchOptions.body = JSON.stringify(req.body);
    }

    const response = await fetch(targetUrl, fetchOptions);
    clearTimeout(timeout);

    // If remote backend responded, forward its real status & data immediately
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const data = await response.json();
      return res.status(response.status).json(data);
    } else {
      const text = await response.text();
      return res.status(response.status).send(text);
    }
  } catch {
    clearTimeout(timeout);
    // Remote backend not reachable or timed out, proceed to local persistence
    return next();
  }
});

// ====================================================
// AUTH ROUTES (/api/auth/*)
// ====================================================

// POST /api/auth/register
app.post("/api/auth/register", (req, res) => {
  try {
    const {
      name,
      email,
      password,
      age,
      gender,
      city,
      country,
      countryCode,
      flagEmoji,
      occupation,
      bio,
      photos,
      interests,
      relationshipGoal,
      latitude,
      longitude,
    } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: "Nombre, correo y contraseña son obligatorios." });
    }

    if (typeof age === "number" && age < 18) {
      return res.status(400).json({ success: false, message: "Debes ser mayor de 18 años para registrarte en Lovvi." });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "La contraseña debe tener al menos 6 caracteres." });
    }

    const db = loadDB();
    const existing = db.accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ success: false, message: "Este correo electrónico ya está registrado." });
    }

    const userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const token = `lovvi_tok_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    const newAccount: DBAccount = {
      userId,
      email: email.toLowerCase().trim(),
      passwordHash: password,
      token,
      createdAt: new Date().toISOString(),
    };

    const newUser: DBUser = {
      id: userId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      age: Number(age) || 24,
      gender: gender || "No especificado",
      city: city || "La Habana",
      country: country || "Cuba",
      countryCode: countryCode || "CU",
      flagEmoji: flagEmoji || "🇨🇺",
      occupation: occupation || "",
      bio: bio || "",
      photos: Array.isArray(photos) && photos.length > 0 ? photos : [],
      interests: Array.isArray(interests) ? interests : [],
      relationshipGoal: relationshipGoal || "Conocer personas",
      latitude: typeof latitude === "number" ? latitude : 23.1136,
      longitude: typeof longitude === "number" ? longitude : -82.3666,
      verified: false,
      likesCount: 0,
      boostsCount: 0,
      isGold: false,
      createdAt: new Date().toISOString(),
    };

    db.accounts.push(newAccount);
    db.users.push(newUser);
    saveDB(db);

    return res.status(201).json({
      success: true,
      message: "Usuario registrado con éxito.",
      token,
      user: newUser,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: "Error al registrar el usuario.", error: error?.message });
  }
});

// POST /api/auth/login
app.post("/api/auth/login", (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Correo y contraseña requeridos." });
    }

    const db = loadDB();
    const account = db.accounts.find(
      (a) => a.email.toLowerCase() === email.toLowerCase().trim() && a.passwordHash === password
    );

    if (!account) {
      return res.status(401).json({ success: false, message: "Credenciales inválidas o cuenta inexistente." });
    }

    const user = db.users.find((u) => u.id === account.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "Perfil de usuario no encontrado." });
    }

    // Refresh token
    const token = `lovvi_tok_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    account.token = token;
    saveDB(db);

    return res.json({
      success: true,
      message: "Inicio de sesión exitoso.",
      token,
      user,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: "Error durante el inicio de sesión.", error: error?.message });
  }
});

// GET /api/auth/me
app.get("/api/auth/me", (req, res) => {
  const db = loadDB();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ success: false, message: "No autenticado." });
  }
  return res.json({ success: true, user });
});

// POST /api/auth/logout
app.post("/api/auth/logout", (req, res) => {
  return res.json({ success: true, message: "Sesión cerrada correctamente." });
});

// POST /api/auth/reset-password
app.post("/api/auth/reset-password", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: "Correo requerido." });
  }
  return res.json({
    success: true,
    message: `Si existe una cuenta asociada a ${email}, recibirás instrucciones para restablecer tu contraseña.`,
  });
});

// ====================================================
// USERS & PROFILE ROUTES (/api/users/*)
// ====================================================

// GET /api/users/profile
app.get("/api/users/profile", (req, res) => {
  const db = loadDB();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ success: false, message: "No autenticado." });
  }
  return res.json({ success: true, profile: user });
});

// PUT /api/users/profile
app.put("/api/users/profile", (req, res) => {
  const db = loadDB();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ success: false, message: "No autenticado." });
  }

  const updates = req.body;
  Object.assign(user, updates);
  saveDB(db);

  return res.json({ success: true, message: "Perfil actualizado.", profile: user });
});

// POST /api/users/report
app.post("/api/users/report", (req, res) => {
  const { reportedUserId, reason } = req.body;
  const db = loadDB();
  const authUser = getAuthUser(req, db);

  const newReport: DBReport = {
    id: `report_${Date.now()}`,
    reporterUserId: authUser?.id || "anonymous",
    reportedUserId: reportedUserId || "unknown",
    reason: reason || "Conducta inapropiada",
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  db.reports.push(newReport);
  saveDB(db);

  return res.json({ success: true, message: "Reporte recibido. El equipo de moderación lo revisará." });
});

// ====================================================
// DISCOVERY ROUTE (/api/discover)
// ====================================================
app.get("/api/discover", (req, res) => {
  const db = loadDB();
  const authUser = getAuthUser(req, db);

  // Return ONLY real users stored in the database, excluding current user and banned profiles
  const profiles = db.users
    .filter((u) => !u.bannedFromDiscover && (!authUser || u.id !== authUser.id))
    .map((u) => {
      const distance = authUser
        ? calculateDistanceKm(authUser.latitude, authUser.longitude, u.latitude, u.longitude)
        : 0;

      return {
        id: u.id,
        name: u.name,
        age: u.age,
        country: u.country || "",
        countryCode: u.countryCode || "",
        flagEmoji: u.flagEmoji || "🌐",
        city: u.city || "",
        distanceKm: distance,
        verified: Boolean(u.verified),
        intent: u.relationshipGoal || "Conocer personas",
        intentIcon: u.relationshipGoal === "Matrimonio" ? "💍" : u.relationshipGoal === "Tener una relación" ? "❤️" : "💬",
        photos: u.photos || [],
        bio: u.bio || "",
        interests: u.interests || [],
        languages: u.languages || ["Español"],
        job: u.occupation || "",
        height: u.height || "",
        zodiac: u.zodiac || "",
        online: true,
        lat: u.latitude,
        lng: u.longitude,
      };
    });

  return res.json({
    success: true,
    count: profiles.length,
    profiles,
  });
});

// ====================================================
// FEATURES & SWIPES (/api/features/*)
// ====================================================

// POST /api/features/swipe
app.post("/api/features/swipe", (req, res) => {
  const { targetId, direction } = req.body;
  if (!targetId || !direction) {
    return res.status(400).json({ success: false, message: "targetId y direction son requeridos." });
  }

  const db = loadDB();
  const authUser = getAuthUser(req, db);
  const currentUserId = authUser?.id || "anon";

  const isSuperLike = direction === "up";
  const newLike: DBLikeRecord = {
    id: `like_${Date.now()}`,
    userId: currentUserId,
    targetId,
    direction,
    isSuperLike,
    createdAt: new Date().toISOString(),
  };
  db.likes.push(newLike);

  // Check if reciprocal like exists
  const reciprocal = db.likes.find(
    (l) => l.userId === targetId && l.targetId === currentUserId && (l.direction === "right" || l.direction === "up")
  );

  let isMatch = false;
  if (reciprocal && (direction === "right" || direction === "up")) {
    isMatch = true;
    const matchId = `match_${Date.now()}`;
    db.matches.push({
      id: matchId,
      users: [currentUserId, targetId],
      createdAt: new Date().toISOString(),
      isSuperMatch: isSuperLike || reciprocal.isSuperLike,
    });

    const targetUser = db.users.find((u) => u.id === targetId);
    db.conversations.push({
      id: `chat_${targetId}`,
      participants: [currentUserId, targetId],
      matchedAt: new Date().toISOString(),
      unread: false,
      unreadCount: 0,
      isSuperMatch: isSuperLike,
      lastMessage: "¡Hicieron Lovvi Match! Di hola 👋",
      lastMessageTime: "Ahora",
      messages: [],
    });
  }

  saveDB(db);
  return res.json({ success: true, isMatch });
});

// GET /api/features/likes-you
app.get("/api/features/likes-you", (req, res) => {
  const db = loadDB();
  const authUser = getAuthUser(req, db);
  const currentUserId = authUser?.id || "";

  const likesReceived = db.likes.filter((l) => l.targetId === currentUserId && (l.direction === "right" || l.direction === "up"));
  const profiles = likesReceived
    .map((l) => {
      const u = db.users.find((user) => user.id === l.userId);
      if (!u) return null;
      return {
        id: l.id,
        candidate: {
          id: u.id,
          name: u.name,
          age: u.age,
          country: u.country || "",
          countryCode: u.countryCode || "",
          flagEmoji: u.flagEmoji || "🌐",
          city: u.city || "",
          photos: u.photos || [],
          bio: u.bio || "",
          interests: u.interests || [],
          verified: u.verified,
        },
        blurred: !authUser?.isGold,
        timestamp: "Reciente",
      };
    })
    .filter(Boolean);

  return res.json({ success: true, count: profiles.length, likes: profiles });
});

// GET /api/features/superlikes
app.get("/api/features/superlikes", (req, res) => {
  const db = loadDB();
  const authUser = getAuthUser(req, db);
  const currentUserId = authUser?.id || "";

  const superLikes = db.likes.filter((l) => l.targetId === currentUserId && l.isSuperLike);
  return res.json({ success: true, count: superLikes.length, superlikes: superLikes });
});

// POST /api/features/boost
app.post("/api/features/boost", (req, res) => {
  const db = loadDB();
  const durationMs = 30 * 60 * 1000;
  db.activeBoostUntil = new Date(Date.now() + durationMs).toISOString();
  saveDB(db);
  return res.json({ success: true, message: "Boost activado por 30 minutos.", expiresAt: db.activeBoostUntil });
});

// GET /api/features/boost
app.get("/api/features/boost", (req, res) => {
  const db = loadDB();
  const isActive = db.activeBoostUntil ? new Date(db.activeBoostUntil) > new Date() : false;
  return res.json({ active: isActive, expiresAt: db.activeBoostUntil });
});

// POST /api/features/rewind
app.post("/api/features/rewind", (req, res) => {
  const db = loadDB();
  const authUser = getAuthUser(req, db);
  const currentUserId = authUser?.id || "";

  const lastLikeIndex = db.likes.map((l) => l.userId).lastIndexOf(currentUserId);
  if (lastLikeIndex !== -1) {
    db.likes.splice(lastLikeIndex, 1);
    saveDB(db);
    return res.json({ success: true, message: "Último swipe deshecho con éxito." });
  }
  return res.status(400).json({ success: false, message: "No hay swipes recientes para deshacer." });
});

// POST /api/features/visits
app.post("/api/features/visits", (req, res) => {
  const { visitedId } = req.body;
  const db = loadDB();
  const authUser = getAuthUser(req, db);

  if (visitedId) {
    db.visits.push({
      id: `v_${Date.now()}`,
      visitorId: authUser?.id || "anon",
      visitedId,
      createdAt: new Date().toISOString(),
    });
    saveDB(db);
  }
  return res.json({ success: true });
});

// GET /api/features/profile-views
app.get("/api/features/profile-views", (req, res) => {
  const db = loadDB();
  const authUser = getAuthUser(req, db);
  const currentUserId = authUser?.id || "";
  const views = db.visits.filter((v) => v.visitedId === currentUserId);
  return res.json({ success: true, count: views.length, views });
});

// GET /api/features/search
app.get("/api/features/search", (req, res) => {
  const q = ((req.query.q as string) || "").toLowerCase();
  const db = loadDB();
  const matches = db.users.filter(
    (u) =>
      u.name.toLowerCase().includes(q) ||
      u.city.toLowerCase().includes(q) ||
      (u.interests || []).some((i) => i.toLowerCase().includes(q))
  );
  return res.json({ success: true, count: matches.length, results: matches });
});

// ====================================================
// CONVERSATIONS & CHAT (/api/conversations/*)
// ====================================================

// GET /api/conversations
app.get("/api/conversations", (req, res) => {
  const db = loadDB();
  const authUser = getAuthUser(req, db);
  const currentUserId = authUser?.id || "";

  const userConversations = db.conversations
    .filter((c) => c.participants.includes(currentUserId))
    .map((c) => {
      const partnerId = c.participants.find((p) => p !== currentUserId) || c.participants[0];
      const partner = db.users.find((u) => u.id === partnerId);
      return {
        id: c.id,
        partner: partner || {
          id: partnerId,
          name: "Usuario",
          age: 25,
          country: "",
          countryCode: "",
          flagEmoji: "🌐",
          city: "",
          distanceKm: 0,
          verified: false,
          intent: "Conocer personas",
          photos: [],
          bio: "",
          interests: [],
          languages: ["Español"],
          online: false,
        },
        lastMessage: c.lastMessage || "",
        lastMessageTime: c.lastMessageTime || "Ahora",
        unreadCount: c.unreadCount || 0,
        messages: c.messages || [],
      };
    });

  return res.json({ success: true, count: userConversations.length, conversations: userConversations });
});

// POST /api/conversations/:id/messages
app.post("/api/conversations/:id/messages", (req, res) => {
  const { id } = req.params;
  const { text, type, metadata } = req.body;

  if (!text) {
    return res.status(400).json({ success: false, message: "Mensaje vacío." });
  }

  const db = loadDB();
  const authUser = getAuthUser(req, db);
  const currentUserId = authUser?.id || "me";

  let conversation = db.conversations.find((c) => c.id === id);
  if (!conversation) {
    const partnerId = id.replace("chat_", "");
    conversation = {
      id,
      participants: [currentUserId, partnerId],
      matchedAt: new Date().toISOString(),
      unread: false,
      unreadCount: 0,
      lastMessage: text,
      lastMessageTime: "Ahora",
      messages: [],
    };
    db.conversations.push(conversation);
  }

  const newMsg: DBMessage = {
    id: `msg_${Date.now()}`,
    senderId: currentUserId,
    senderName: authUser?.name || "Usuario",
    text,
    type: type || "text",
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    isMine: true,
    status: "sent",
    ...(metadata || {}),
  };

  conversation.messages.push(newMsg);
  conversation.lastMessage = text;
  conversation.lastMessageTime = "Ahora";
  saveDB(db);

  return res.json({ success: true, message: newMsg });
});

// POST /api/conversations/:id/read
app.post("/api/conversations/:id/read", (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  const conversation = db.conversations.find((c) => c.id === id);
  if (conversation) {
    conversation.unreadCount = 0;
    conversation.unread = false;
    saveDB(db);
  }
  return res.json({ success: true });
});

// ====================================================
// ADMIN MODERATION & METRICS (/api/admin/*)
// ====================================================

// GET /api/admin/stats
app.get("/api/admin/stats", (req, res) => {
  const db = loadDB();
  return res.json({
    success: true,
    totalUsers: db.users.length,
    activeMatches: db.matches.length,
    pendingReports: db.reports.filter((r) => r.status === "pending").length,
    activeConversations: db.conversations.length,
    boostActive: db.activeBoostUntil ? new Date(db.activeBoostUntil) > new Date() : false,
    backendStatus: "Conectado",
    remoteBackendUrl: REMOTE_BACKEND,
  });
});

// GET /api/admin/reports
app.get("/api/admin/reports", (req, res) => {
  const db = loadDB();
  return res.json({ success: true, reports: db.reports });
});

// POST /api/admin/users/:id/ban
app.post("/api/admin/users/:id/ban", (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  const user = db.users.find((u) => u.id === id);
  if (user) {
    user.bannedFromDiscover = true;
    saveDB(db);
    return res.json({ success: true, message: `Usuario ${user.name} bloqueado de Discover.` });
  }
  return res.status(404).json({ success: false, message: "Usuario no encontrado." });
});

// POST /api/admin/users/:id/verify
app.post("/api/admin/users/:id/verify", (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  const user = db.users.find((u) => u.id === id);
  if (user) {
    user.verified = true;
    saveDB(db);
    return res.json({ success: true, message: `Insignia de verificación asignada a ${user.name}.` });
  }
  return res.status(404).json({ success: false, message: "Usuario no encontrado." });
});

// ====================================================
// GEMINI SMART CHAT ASSISTANT (/api/chat/*)
// ====================================================
app.post("/api/chat/ai-reply", async (req, res) => {
  try {
    const { partnerName, partnerAge, partnerCountry, partnerBio, partnerIntent, conversationHistory, lastUserMessage } =
      req.body;

    const ai = getAIClient();
    if (!ai) {
      return res.json({
        reply: "¡Hola! Qué lindo conectar contigo. ¿Cómo estás hoy? ✨",
        source: "fallback",
      });
    }

    const historyFormatted = Array.isArray(conversationHistory)
      ? conversationHistory.slice(-8).map((m: any) => `${m.isMine ? "Usuario" : partnerName}: ${m.text}`).join("\n")
      : "";

    const systemInstruction = `Eres ${partnerName}, una persona de ${partnerAge} años originaria de ${
      partnerCountry || "un país internacional"
    }.
Tu perfil en la app de citas "Lovvi" dice: "${partnerBio || "Buscando conectar con gente especial"}".
Tu objetivo de relación en Lovvi es: "${partnerIntent || "Conocer gente y tener una relación"}".
Estás chateando en la app de citas "Lovvi".
Instrucciones:
1. Responde de forma natural, atractiva, coqueta, cálida y amigable.
2. Si el usuario habla en español, responde en español fresco.
3. Respuestas concisas (1 a 3 oraciones), usa emojis sutiles y haz preguntas para mantener la química.
4. NUNCA menciones que eres una IA o modelo de lenguaje.`;

    const prompt = `Historial reciente del chat:\n${historyFormatted}\n\nÚltimo mensaje recibido del usuario: "${lastUserMessage}"\n\nResponde como ${partnerName}:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.85,
        maxOutputTokens: 180,
      },
    });

    const replyText = response.text?.trim() || "¡Hola! Qué lindo saber de ti 😊";
    return res.json({ reply: replyText, source: "gemini" });
  } catch {
    return res.json({
      reply: "¡Hola! Qué lindo conectar contigo. ¿Cómo estás hoy? ✨",
      source: "fallback_error",
    });
  }
});

app.post("/api/chat/icebreaker", async (req, res) => {
  try {
    const { partnerName, interests } = req.body;
    const ai = getAIClient();
    if (!ai) {
      return res.json({
        icebreakers: [
          `Hola ${partnerName} 👋 ¿Qué es lo que más te apasiona hacer en tus tiempos libres?`,
          `¡Hola! Vi que te gusta ${interests?.[0] || "viajar"} 🌟 ¿Cuál ha sido tu mejor experiencia?`,
          `¡Hola ${partnerName}! Si pudieras viajar a cualquier lugar mañana, ¿a dónde irías? ✈️`,
        ],
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Genera 3 abridores de conversación (icebreakers) coquetos y originales en español para iniciar un chat con ${partnerName}, a quien le gusta: ${(
        interests || []
      ).join(", ")}. Devuelve solo las 3 frases separadas por saltos de línea.`,
      config: {
        temperature: 0.8,
        maxOutputTokens: 150,
      },
    });

    const lines = (response.text || "")
      .split("\n")
      .map((l) => l.replace(/^\d+[\.\)\-]\s*/, "").trim())
      .filter(Boolean)
      .slice(0, 3);

    return res.json({
      icebreakers:
        lines.length > 0
          ? lines
          : [
              `Hola ${partnerName} 👋 ¿Qué tal tu día?`,
              `¡Hola! Me encantó tu foto ✨`,
              `¿Qué tipo de planes te gusta hacer los fines de semana? ☕`,
            ],
    });
  } catch {
    return res.json({
      icebreakers: [
        "¡Hola! ¿Cómo va todo? 👋",
        "Me llamó mucho la atención tu perfil ✨",
        "¿Qué música te gusta escuchar últimamente? 🎵",
      ],
    });
  }
});

// ====================================================
// SERVER START & VITE MIDDLEWARE
// ====================================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: ["lovvi.garcia.dpdns.org", "all", "localhost", "127.0.0.1"],
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Lovvi Server running on http://0.0.0.0:${PORT} (Proxy target: ${REMOTE_BACKEND})`);
  });
}

startServer();
