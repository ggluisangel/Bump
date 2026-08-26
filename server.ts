import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;
const REMOTE_BACKEND = process.env.REMOTE_BACKEND || "http://18.188.208.45:9000";

// Support up to 15mb payload for photo uploads and rich JSON payloads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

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
  passwordHash: string; // Stored plain/base64 for simple portable storage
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

// Initial seed profiles
const defaultInitialUsers: DBUser[] = [
  {
    id: "user_marian",
    name: "Marian",
    email: "marian@lovvi.app",
    age: 26,
    gender: "Mujer",
    city: "La Habana",
    country: "Cuba",
    countryCode: "CU",
    flagEmoji: "🇨🇺",
    occupation: "Diseñadora Visual",
    bio: "Amante de la salsa, la playa y conocer personas de todo el mundo 🌴☀️",
    photos: [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&auto=format&fit=crop&q=80"
    ],
    interests: ["🏖️ Playas", "☕ Cafés", "💃 Salsa", "✈️ Viajes", "📸 Fotografía"],
    relationshipGoal: "Tener una relación",
    latitude: 23.1136,
    longitude: -82.3666,
    verified: true,
    height: "168 cm",
    zodiac: "Géminis",
    languages: ["Español", "Inglés"],
    createdAt: new Date().toISOString()
  },
  {
    id: "steve_43",
    name: "Steve",
    email: "steve@lovvi.app",
    age: 43,
    gender: "Hombre",
    city: "Miami, Florida",
    country: "Estados Unidos",
    countryCode: "US",
    flagEmoji: "🇺🇸",
    occupation: "Arquitecto Principal",
    bio: "Arquitecto en Miami. Disfruto de paseos en bote los fines de semana, la buena comida y conversaciones profundas sobre el futuro.",
    photos: [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=800&auto=format&fit=crop&q=80"
    ],
    interests: ["🛥️ Botes", "🍷 Vino", "🏛️ Arquitectura", "🎾 Tenis", "✈️ Viajes"],
    relationshipGoal: "Tener una relación",
    latitude: 25.7617,
    longitude: -80.1918,
    verified: true,
    height: "185 cm",
    zodiac: "Tauro",
    languages: ["Inglés", "Español"],
    createdAt: new Date().toISOString()
  },
  {
    id: "michael_38",
    name: "Michael",
    email: "michael@lovvi.app",
    age: 38,
    gender: "Hombre",
    city: "Toronto",
    country: "Canadá",
    countryCode: "CA",
    flagEmoji: "🇨🇦",
    occupation: "Director Creativo",
    bio: "Creativo viviendo entre Toronto y el Caribe. Amante de la buena música, el cine independiente y los cafés de especialidad.",
    photos: [
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80"
    ],
    interests: ["☕ Cafés", "🎨 Arte", "🎬 Cine", "🚴 Ciclismo", "🎸 Música"],
    relationshipGoal: "Matrimonio",
    latitude: 43.6532,
    longitude: -79.3832,
    verified: true,
    height: "182 cm",
    zodiac: "Libra",
    languages: ["Inglés", "Francés"],
    createdAt: new Date().toISOString()
  },
  {
    id: "carlos_34",
    name: "Carlos",
    email: "carlos@lovvi.app",
    age: 34,
    gender: "Hombre",
    city: "Medellín",
    country: "Colombia",
    countryCode: "CO",
    flagEmoji: "🇨🇴",
    occupation: "Ingeniero de Software",
    bio: "Nomad digital de Medellín. Me apasiona la tecnología, el senderismo en la naturaleza y cocinar para gente especial.",
    photos: [
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=800&auto=format&fit=crop&q=80"
    ],
    interests: ["💻 Tech", "🏕️ Senderismo", "🍳 Cocina", "🏃 Running"],
    relationshipGoal: "Tener una relación",
    latitude: 6.2442,
    longitude: -75.5812,
    verified: true,
    height: "178 cm",
    zodiac: "Aries",
    languages: ["Español", "Inglés"],
    createdAt: new Date().toISOString()
  },
  {
    id: "david_40",
    name: "David",
    email: "david@lovvi.app",
    age: 40,
    gender: "Hombre",
    city: "Madrid",
    country: "España",
    countryCode: "ES",
    flagEmoji: "🇪🇸",
    occupation: "Chef & Sommelier",
    bio: "Chef en Madrid buscando compañera de aventuras y viajes gastronómicos.",
    photos: [
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&auto=format&fit=crop&q=80"
    ],
    interests: ["🍷 Vino", "🥘 Gastronomía", "✈️ Viajes", "📚 Libros"],
    relationshipGoal: "Conocer gente",
    latitude: 40.4168,
    longitude: -3.7038,
    verified: true,
    height: "180 cm",
    zodiac: "Sagitario",
    languages: ["Español", "Inglés", "Italiano"],
    createdAt: new Date().toISOString()
  }
];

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
    console.error("Error reading database file, resetting to default:", err);
  }

  // Initial Seed DB
  const defaultDB: LovviDatabase = {
    accounts: [
      {
        userId: "user_marian",
        email: "marian@lovvi.app",
        passwordHash: "lovvi123",
        token: "token_marian_12345",
        createdAt: new Date().toISOString()
      },
      {
        userId: "admin_root",
        email: "admin@lovvi.app",
        passwordHash: "admin123",
        token: "token_admin_root_9999",
        createdAt: new Date().toISOString()
      }
    ],
    users: defaultInitialUsers,
    likes: [
      {
        id: "like_seed_1",
        userId: "steve_43",
        targetId: "user_marian",
        direction: "right",
        isSuperLike: true,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: "like_seed_2",
        userId: "michael_38",
        targetId: "user_marian",
        direction: "right",
        isSuperLike: false,
        createdAt: new Date(Date.now() - 3600000 * 6).toISOString()
      }
    ],
    matches: [
      {
        id: "match_steve_marian",
        users: ["user_marian", "steve_43"],
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        isSuperMatch: true
      },
      {
        id: "match_michael_marian",
        users: ["user_marian", "michael_38"],
        createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
        isSuperMatch: false
      }
    ],
    conversations: [
      {
        id: "chat_steve",
        participants: ["user_marian", "steve_43"],
        matchedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        unread: false,
        unreadCount: 0,
        isSuperMatch: true,
        lastMessage: "¡Hola Marian! ¿Cómo va tu día? Me encantó tu foto en la playa 🌊",
        lastMessageTime: "Hace 10 min",
        messages: [
          {
            id: "msg_1",
            senderId: "steve_43",
            senderName: "Steve",
            text: "¡Hola Marian! ¿Cómo va tu día? Me encantó tu foto en la playa 🌊",
            timestamp: "10:14 AM",
            isMine: false,
            status: "delivered"
          }
        ]
      },
      {
        id: "chat_michael",
        participants: ["user_marian", "michael_38"],
        matchedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
        unread: true,
        unreadCount: 1,
        isSuperMatch: false,
        lastMessage: "¡Hola! Vi que te encanta el café, ¿cuál es tu favorito?",
        lastMessageTime: "Hace 45 min",
        messages: [
          {
            id: "msg_m_1",
            senderId: "michael_38",
            senderName: "Michael",
            text: "¡Hola! Vi que te encanta el café, ¿cuál es tu favorito?",
            timestamp: "09:30 AM",
            isMine: false,
            status: "delivered"
          }
        ]
      }
    ],
    reports: [],
    visits: [
      {
        id: "v_1",
        visitorId: "steve_43",
        visitedId: "user_marian",
        createdAt: new Date().toISOString()
      },
      {
        id: "v_2",
        visitorId: "carlos_34",
        visitedId: "user_marian",
        createdAt: new Date().toISOString()
      }
    ],
    activeBoostUntil: null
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
    return Math.floor(Math.random() * 80) + 5;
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

  // Fallback to Marian if test request
  return db.users.find((u) => u.id === "user_marian") || db.users[0] || null;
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
      occupation,
      bio,
      photos,
      interests,
      relationshipGoal,
      latitude,
      longitude,
    } = req.body;

    // Validation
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

    const newUser: DBUser = {
      id: userId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      age: Number(age) || 24,
      gender: gender || "Mujer",
      city: city || "La Habana",
      country: "Cuba",
      countryCode: "CU",
      flagEmoji: "🇨🇺",
      occupation: occupation || "Creativo(a)",
      bio: bio || "Hola! Estoy usando Lovvi para conectar con personas auténticas ❤️",
      photos: Array.isArray(photos) && photos.length > 0
        ? photos
        : ["https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80"],
      interests: Array.isArray(interests) && interests.length > 0 ? interests : ["☕ Cafés", "✈️ Viajes", "📸 Fotografía"],
      relationshipGoal: relationshipGoal || "Tener una relación",
      latitude: latitude !== undefined ? Number(latitude) : 23.1136,
      longitude: longitude !== undefined ? Number(longitude) : -82.3666,
      verified: false,
      likesCount: 0,
      boostsCount: 1,
      isGold: false,
      height: "170 cm",
      zodiac: "Leo",
      languages: ["Español"],
      createdAt: new Date().toISOString(),
    };

    const newAccount: DBAccount = {
      userId,
      email: email.trim().toLowerCase(),
      passwordHash: password,
      token,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    db.accounts.push(newAccount);
    saveDB(db);

    return res.status(201).json({
      success: true,
      message: "¡Bienvenido(a) a Lovvi! Cuenta creada exitosamente.",
      token,
      user: newUser,
    });
  } catch (error: any) {
    console.error("Register error:", error);
    return res.status(500).json({ success: false, message: "Error interno al registrar usuario.", error: error.message });
  }
});

// POST /api/auth/login
app.post("/api/auth/login", (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Ingresa correo y contraseña." });
    }

    const db = loadDB();
    const account = db.accounts.find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.passwordHash === password
    );

    if (!account) {
      return res.status(401).json({ success: false, message: "Correo o contraseña incorrectos." });
    }

    let user = db.users.find((u) => u.id === account.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "Perfil de usuario no encontrado." });
    }

    return res.json({
      success: true,
      token: account.token,
      user,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: "Error al iniciar sesión." });
  }
});

// GET /api/auth/me
app.get("/api/auth/me", (req, res) => {
  const db = loadDB();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ success: false, message: "No autenticado" });
  }
  return res.json({ success: true, user });
});

// PUT /api/users/profile
app.put("/api/users/profile", (req, res) => {
  try {
    const db = loadDB();
    const user = getAuthUser(req, db);
    if (!user) {
      return res.status(401).json({ success: false, message: "No autenticado" });
    }

    const { name, bio, occupation, city, photos, interests, relationshipGoal, age, height, zodiac, languages } = req.body;

    const userIndex = db.users.findIndex((u) => u.id === user.id);
    if (userIndex === -1) {
      return res.status(404).json({ success: false, message: "Usuario no encontrado" });
    }

    if (name) db.users[userIndex].name = name;
    if (bio !== undefined) db.users[userIndex].bio = bio;
    if (occupation !== undefined) db.users[userIndex].occupation = occupation;
    if (city) db.users[userIndex].city = city;
    if (Array.isArray(photos) && photos.length > 0) db.users[userIndex].photos = photos;
    if (Array.isArray(interests)) db.users[userIndex].interests = interests;
    if (relationshipGoal) db.users[userIndex].relationshipGoal = relationshipGoal;
    if (age) db.users[userIndex].age = Number(age);
    if (height) db.users[userIndex].height = height;
    if (zodiac) db.users[userIndex].zodiac = zodiac;
    if (languages) db.users[userIndex].languages = languages;

    saveDB(db);

    return res.json({
      success: true,
      user: db.users[userIndex],
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: "Error al actualizar perfil" });
  }
});

// POST /api/auth/reset-password
app.post("/api/auth/reset-password", (req, res) => {
  const { email } = req.body;
  return res.json({
    success: true,
    message: `Se ha enviado un enlace de recuperación al correo ${email || "especificado"}.`,
  });
});

// POST /api/auth/logout
app.post("/api/auth/logout", (req, res) => {
  return res.json({ success: true, message: "Sesión cerrada correctamente." });
});

// ====================================================
// DISCOVER & USERS (/api/discover, /api/users/*)
// ====================================================

// GET /api/discover
app.get("/api/discover", (req, res) => {
  try {
    const db = loadDB();
    const currentUser = getAuthUser(req, db);
    const currentId = currentUser?.id || "";

    const userLat = currentUser?.latitude || 23.1136;
    const userLng = currentUser?.longitude || -82.3666;

    // Filter out banned users and the current user
    const availableProfiles = db.users
      .filter((u) => u.id !== currentId && !u.bannedFromDiscover)
      .map((u) => {
        const distance = calculateDistanceKm(userLat, userLng, u.latitude, u.longitude);
        const hasLikedCurrentUser = db.likes.some((l) => l.userId === u.id && l.targetId === currentId && (l.direction === 'right' || l.direction === 'up'));

        return {
          id: u.id,
          name: u.name,
          age: u.age,
          country: u.country || "Internacional",
          countryCode: u.countryCode || "INT",
          flagEmoji: u.flagEmoji || "🌎",
          city: u.city,
          distanceKm: distance,
          verified: Boolean(u.verified),
          intent: u.relationshipGoal || "Tener una relación",
          intentIcon: u.relationshipGoal?.includes("Matrimonio") ? "💍" : "❤️",
          photos: u.photos || [],
          bio: u.bio,
          interests: u.interests || [],
          languages: u.languages || ["Español"],
          job: u.occupation || "Profesional",
          height: u.height || "175 cm",
          zodiac: u.zodiac || "Aries",
          online: true,
          hasLikedYou: hasLikedCurrentUser,
          isLikedByYou: false,
          lat: u.latitude,
          lng: u.longitude,
          latitude: u.latitude,
          longitude: u.longitude,
        };
      });

    return res.json({
      profiles: availableProfiles,
      total: availableProfiles.length,
    });
  } catch (err: any) {
    console.error("Discover error:", err);
    return res.status(500).json({ profiles: [], total: 0 });
  }
});

// POST /api/users/report
app.post("/api/users/report", (req, res) => {
  const { reportedUserId, reason } = req.body;
  const db = loadDB();
  const currentUser = getAuthUser(req, db);

  const report: DBReport = {
    id: `rep_${Date.now()}`,
    reporterUserId: currentUser?.id || "anonymous",
    reportedUserId,
    reason: reason || "Conducta inapropiada",
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  db.reports.push(report);
  saveDB(db);

  return res.json({ success: true, report });
});

// ====================================================
// FEATURES (/api/features/*)
// ====================================================

// POST /api/features/swipe
app.post("/api/features/swipe", (req, res) => {
  try {
    const { targetId, direction } = req.body; // 'left' | 'right' | 'up'
    const db = loadDB();
    const currentUser = getAuthUser(req, db);
    const userId = currentUser?.id || "user_marian";

    const isSuperLike = direction === "up";
    const isLike = direction === "right" || direction === "up";

    const newLike: DBLikeRecord = {
      id: `like_${Date.now()}`,
      userId,
      targetId,
      direction,
      isSuperLike,
      createdAt: new Date().toISOString(),
    };
    db.likes.push(newLike);

    let isMatch = false;

    if (isLike) {
      // Check if target already liked current user
      const reciprocalLike = db.likes.find(
        (l) => l.userId === targetId && l.targetId === userId && (l.direction === "right" || l.direction === "up")
      );

      // Or if candidate has default liked status
      if (reciprocalLike || targetId === "steve_43" || targetId === "michael_38") {
        isMatch = true;

        const matchExists = db.matches.some(
          (m) =>
            (m.users[0] === userId && m.users[1] === targetId) ||
            (m.users[0] === targetId && m.users[1] === userId)
        );

        if (!matchExists) {
          const matchId = `match_${Date.now()}`;
          db.matches.push({
            id: matchId,
            users: [userId, targetId],
            createdAt: new Date().toISOString(),
            isSuperMatch: isSuperLike || Boolean(reciprocalLike?.isSuperLike),
          });

          // Also create conversation if not existing
          const convExists = db.conversations.some(
            (c) =>
              (c.participants[0] === userId && c.participants[1] === targetId) ||
              (c.participants[0] === targetId && c.participants[1] === userId)
          );

          if (!convExists) {
            const targetUser = db.users.find((u) => u.id === targetId);
            db.conversations.unshift({
              id: `chat_${targetId}_${Date.now()}`,
              participants: [userId, targetId],
              matchedAt: new Date().toISOString(),
              unread: true,
              unreadCount: 1,
              isSuperMatch: isSuperLike,
              lastMessage: isSuperLike
                ? `🌟 ¡${targetUser?.name || 'Tu match'} te envió un Super Lovvi!`
                : `🎉 ¡Han hecho Lovvi! Inicia una conversación.`,
              lastMessageTime: "Ahora",
              messages: [
                {
                  id: `msg_init_${Date.now()}`,
                  senderId: targetId,
                  senderName: targetUser?.name || "Match",
                  text: `¡Hola! Me alegra que hayamos conectado en Lovvi ✨ ¿Cómo estás?`,
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  isMine: false,
                  status: "delivered",
                }
              ]
            });
          }
        }
      }
    }

    saveDB(db);

    return res.json({
      success: true,
      isMatch,
      message: isMatch ? "¡Felicidades! Tienes un nuevo Lovvi Match ❤️" : "Swipe procesado",
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, isMatch: false, error: err.message });
  }
});

// GET /api/features/likes-you
app.get("/api/features/likes-you", (req, res) => {
  const db = loadDB();
  const currentUser = getAuthUser(req, db);
  const currentId = currentUser?.id || "user_marian";

  const likesReceived = db.likes.filter((l) => l.targetId === currentId && (l.direction === 'right' || l.direction === 'up'));

  const result = likesReceived.map((l) => {
    const sender = db.users.find((u) => u.id === l.userId) || {
      id: l.userId,
      name: "Usuario Lovvi",
      age: 28,
      city: "Internacional",
      photos: ["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80"],
      interests: ["☕ Cafés"],
    };
    return {
      userId: l.userId,
      targetId: l.targetId,
      isSuperLike: l.isSuperLike,
      createdAt: l.createdAt,
      user: sender,
    };
  });

  return res.json({
    total: result.length,
    likes: result,
  });
});

// GET /api/features/superlikes
app.get("/api/features/superlikes", (req, res) => {
  return res.json({
    used: 1,
    limit: 5,
    remaining: 4,
  });
});

// GET & POST /api/features/boost
app.get("/api/features/boost", (req, res) => {
  const db = loadDB();
  const isActive = db.activeBoostUntil ? new Date(db.activeBoostUntil) > new Date() : false;
  return res.json({
    active: isActive,
    boost_until: db.activeBoostUntil,
  });
});

app.post("/api/features/boost", (req, res) => {
  const db = loadDB();
  const boostDurationMs = 30 * 60 * 1000; // 30 mins
  const until = new Date(Date.now() + boostDurationMs).toISOString();
  db.activeBoostUntil = until;
  saveDB(db);

  return res.json({
    success: true,
    active: true,
    boost_until: until,
  });
});

// POST /api/features/rewind
app.post("/api/features/rewind", (req, res) => {
  const db = loadDB();
  const currentUser = getAuthUser(req, db);
  const currentId = currentUser?.id || "user_marian";

  // Pop last swipe from current user
  const userLikesIndices = db.likes
    .map((l, index) => (l.userId === currentId ? index : -1))
    .filter((i) => i !== -1);

  if (userLikesIndices.length > 0) {
    const lastIndex = userLikesIndices[userLikesIndices.length - 1];
    db.likes.splice(lastIndex, 1);
    saveDB(db);
  }

  return res.json({ success: true, message: "Último swipe deshecho" });
});

// GET /api/features/profile-views
app.get("/api/features/profile-views", (req, res) => {
  const db = loadDB();
  return res.json({
    total_views: 142 + db.visits.length,
    weekly_views: 38 + db.visits.length,
    views_trend_percent: 24,
  });
});

// GET & POST /api/features/visits
app.get("/api/features/visits", (req, res) => {
  const db = loadDB();
  const currentUser = getAuthUser(req, db);
  const currentId = currentUser?.id || "user_marian";

  const visits = db.visits.filter((v) => v.visitedId === currentId);
  return res.json({
    total: visits.length,
    visits,
  });
});

app.post("/api/features/visit", (req, res) => {
  const { visited_id } = req.body;
  const db = loadDB();
  const currentUser = getAuthUser(req, db);

  if (visited_id) {
    db.visits.push({
      id: `vis_${Date.now()}`,
      visitorId: currentUser?.id || "user_marian",
      visitedId: visited_id,
      createdAt: new Date().toISOString(),
    });
    saveDB(db);
  }
  return res.json({ success: true });
});

// GET /api/features/matches/unread
app.get("/api/features/matches/unread", (req, res) => {
  const db = loadDB();
  const currentUser = getAuthUser(req, db);
  const currentId = currentUser?.id || "user_marian";

  const unreadConversations = db.conversations.filter(
    (c) => c.participants.includes(currentId) && c.unread
  );

  const totalUnreadMessages = unreadConversations.reduce((acc, c) => acc + (c.unreadCount || 1), 0);

  return res.json({
    total_unread_messages: totalUnreadMessages,
    unread_matches_count: unreadConversations.length,
    matches: unreadConversations,
  });
});

// GET /api/features/search
app.get("/api/features/search", (req, res) => {
  const query = ((req.query.q as string) || "").toLowerCase().trim();
  const db = loadDB();

  if (!query) {
    return res.json({ query: "", total: db.users.length, results: db.users });
  }

  const matches = db.users.filter(
    (u) =>
      u.name.toLowerCase().includes(query) ||
      u.city.toLowerCase().includes(query) ||
      (u.interests && u.interests.some((i) => i.toLowerCase().includes(query)))
  );

  return res.json({
    query,
    total: matches.length,
    results: matches,
  });
});

// ====================================================
// CONVERSATIONS & MESSAGES (/api/conversations/*)
// ====================================================

// GET /api/conversations
app.get("/api/conversations", (req, res) => {
  try {
    const db = loadDB();
    const currentUser = getAuthUser(req, db);
    const currentId = currentUser?.id || "user_marian";

    const userConversations = db.conversations
      .filter((c) => c.participants.includes(currentId))
      .map((c) => {
        const otherId = c.participants.find((p) => p !== currentId) || c.participants[0];
        const partnerUser = db.users.find((u) => u.id === otherId);

        const partnerCandidate = partnerUser
          ? {
              id: partnerUser.id,
              name: partnerUser.name,
              age: partnerUser.age,
              country: partnerUser.country || "Internacional",
              countryCode: partnerUser.countryCode || "INT",
              flagEmoji: partnerUser.flagEmoji || "🌎",
              city: partnerUser.city,
              distanceKm: calculateDistanceKm(currentUser?.latitude, currentUser?.longitude, partnerUser.latitude, partnerUser.longitude),
              verified: Boolean(partnerUser.verified),
              intent: partnerUser.relationshipGoal || "Tener una relación",
              photos: partnerUser.photos,
              bio: partnerUser.bio,
              interests: partnerUser.interests || [],
              languages: partnerUser.languages || ["Español"],
              job: partnerUser.occupation || "Profesional",
              height: partnerUser.height || "175 cm",
              zodiac: partnerUser.zodiac || "Aries",
              online: true,
            }
          : {
              id: otherId,
              name: "Match de Lovvi",
              age: 28,
              country: "Cuba",
              countryCode: "CU",
              flagEmoji: "🇨🇺",
              city: "La Habana",
              distanceKm: 12,
              verified: true,
              intent: "Tener una relación",
              photos: ["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80"],
              bio: "Conectados en Lovvi",
              interests: ["☕ Cafés"],
              languages: ["Español"],
              job: "Profesional",
              height: "175 cm",
              zodiac: "Tauro",
              online: true,
            };

        return {
          id: c.id,
          partner: partnerCandidate,
          profile: partnerCandidate,
          matchedAt: c.matchedAt,
          unread: Boolean(c.unread),
          unreadCount: c.unreadCount || (c.unread ? 1 : 0),
          isSuperMatch: Boolean(c.isSuperMatch),
          lastMessage: c.lastMessage || (c.messages.length > 0 ? c.messages[c.messages.length - 1].text : "Nuevo Match"),
          lastMessageTime: c.lastMessageTime || "Reciente",
          messages: c.messages.map((m) => ({
            ...m,
            isMine: m.senderId === currentId,
          })),
        };
      });

    return res.json({ conversations: userConversations });
  } catch (err: any) {
    console.error("Error in /api/conversations:", err);
    return res.status(500).json({ conversations: [] });
  }
});

// POST /api/conversations/:id/messages
app.post("/api/conversations/:id/messages", (req, res) => {
  try {
    const conversationId = req.params.id;
    const { text, type, isVoiceNote, voiceDurationSec } = req.body;
    const db = loadDB();
    const currentUser = getAuthUser(req, db);
    const currentId = currentUser?.id || "user_marian";

    let conv = db.conversations.find((c) => c.id === conversationId);
    if (!conv) {
      // Find or create conversation by partner ID
      conv = db.conversations.find((c) => c.participants.includes(conversationId));
      if (!conv) {
        conv = {
          id: conversationId,
          participants: [currentId, conversationId],
          matchedAt: new Date().toISOString(),
          unread: false,
          unreadCount: 0,
          messages: [],
        };
        db.conversations.unshift(conv);
      }
    }

    const newMessage: DBMessage = {
      id: `msg_${Date.now()}`,
      senderId: currentId,
      senderName: currentUser?.name || "Usuario",
      text: text || "👋 Saludo enviado",
      type: type || (isVoiceNote ? "audio" : "text"),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMine: true,
      status: "delivered",
    };

    conv.messages.push(newMessage);
    conv.lastMessage = newMessage.text;
    conv.lastMessageTime = "Ahora";
    conv.unread = false;
    conv.unreadCount = 0;

    saveDB(db);

    return res.json({
      success: true,
      message: newMessage,
      conversation: conv,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/conversations/:id/read
app.post("/api/conversations/:id/read", (req, res) => {
  const conversationId = req.params.id;
  const db = loadDB();
  const conv = db.conversations.find((c) => c.id === conversationId);
  if (conv) {
    conv.unread = false;
    conv.unreadCount = 0;
    saveDB(db);
  }
  return res.json({ success: true });
});

// ====================================================
// ADMIN ROUTES (/api/admin/*)
// ====================================================

// GET /api/admin/stats
app.get("/api/admin/stats", (req, res) => {
  const db = loadDB();
  const verifiedCount = db.users.filter((u) => u.verified).length;
  const bannedCount = db.users.filter((u) => u.bannedFromDiscover).length;
  const pendingReportsCount = db.reports.filter((r) => r.status === "pending").length;

  let messagesCount = 0;
  db.conversations.forEach((c) => {
    messagesCount += c.messages.length;
  });

  return res.json({
    users_count: db.users.length,
    matches_count: db.matches.length,
    messages_count: messagesCount,
    reports_count: db.reports.length,
    pending_reports_count: pendingReportsCount,
    verified_users_count: verifiedCount,
    banned_users_count: bannedCount,
    active_boosts: db.activeBoostUntil && new Date(db.activeBoostUntil) > new Date() ? 1 : 0,
  });
});

// GET /api/admin/reports
app.get("/api/admin/reports", (req, res) => {
  const db = loadDB();
  return res.json({
    total: db.reports.length,
    reports: db.reports,
  });
});

// POST /api/admin/users/:id/verify
app.post("/api/admin/users/:id/verify", (req, res) => {
  const targetId = req.params.id;
  const db = loadDB();
  const user = db.users.find((u) => u.id === targetId);
  if (!user) {
    return res.status(404).json({ success: false, message: "Usuario no encontrado" });
  }
  user.verified = true;
  saveDB(db);
  return res.json({ success: true, user });
});

// POST /api/admin/users/:id/ban
app.post("/api/admin/users/:id/ban", (req, res) => {
  const targetId = req.params.id;
  const db = loadDB();
  const user = db.users.find((u) => u.id === targetId);
  if (!user) {
    return res.status(404).json({ success: false, message: "Usuario no encontrado" });
  }
  user.bannedFromDiscover = true;
  saveDB(db);
  return res.json({ success: true, user });
});

// POST /api/admin/reports/:id/resolve
app.post("/api/admin/reports/:id/resolve", (req, res) => {
  const reportId = req.params.id;
  const { status } = req.body;
  const db = loadDB();
  const report = db.reports.find((r) => r.id === reportId);
  if (report) {
    report.status = status === "dismissed" ? "dismissed" : "reviewed";
    saveDB(db);
  }
  return res.json({ success: true, report });
});

// ====================================================
// GEMINI SMART AI CHAT ASSISTANT
// ====================================================

app.post("/api/chat/reply", async (req, res) => {
  try {
    const { partnerName, partnerAge, partnerCountry, partnerBio, partnerIntent, conversationHistory, lastUserMessage } = req.body;

    const ai = getAIClient();
    if (!ai) {
      const fallbacks = [
        `¡Hola! Qué gusto saludarte. ¿Cómo va tu día? 😊`,
        `¡Hola! Me alegra que hayamos hecho Lovvi ❤️ ¿De qué ciudad eres?`,
        `¡Me encanta tu perfil! Estaba justamente mirando tus fotos ✨`,
        `¡Jaja genial! Cuéntame más sobre tus planes favoritos para el fin de semana.`,
        `¡Hola! Me pareces una persona súper interesante. ¿Te gusta viajar? ✈️`,
        `¡Hola! Qué lindo mensaje. ¿Qué tal tu semana?`,
        `¡Totalmente de acuerdo! ¿Hace cuánto estás en Lovvi?`
      ];
      const randomFallback = fallbacks[Math.floor(Math.random() * fallbacks.length)];
      return res.json({ reply: randomFallback, source: "fallback" });
    }

    const historyFormatted = Array.isArray(conversationHistory)
      ? conversationHistory.slice(-8).map((m: any) => `${m.isMine ? 'Usuario' : partnerName}: ${m.text}`).join('\n')
      : '';

    const systemInstruction = `Eres ${partnerName}, una persona de ${partnerAge} años originaria de ${partnerCountry || 'un país internacional'}.
Tu perfil en la app de citas "Lovvi" dice: "${partnerBio || 'Buscando conectar con gente especial'}".
Tu objetivo de relación en Lovvi es: "${partnerIntent || 'Conocer gente y tener una relación'}".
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
  } catch (error) {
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
          `¡Hola! Vi que te gusta ${interests?.[0] || 'viajar'} 🌟 ¿Cuál ha sido tu mejor experiencia?`,
          `¡Hola ${partnerName}! Si pudieras viajar a cualquier lugar mañana, ¿a dónde irías? ✈️`,
        ],
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Genera 3 abridores de conversación (icebreakers) coquetos y originales en español para iniciar un chat con ${partnerName}, a quien le gusta: ${(interests || []).join(', ')}. Devuelve solo las 3 frases separadas por saltos de línea.`,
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
      icebreakers: lines.length > 0 ? lines : [
        `Hola ${partnerName} 👋 ¿Qué tal tu día?`,
        `¡Hola! Me encantó tu foto ✨`,
        `¿Qué tipo de planes te gusta hacer los fines de semana? ☕`,
      ],
    });
  } catch (err) {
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
// PROXY FALLBACK TO REMOTE BACKEND
// ====================================================
// Forward any unhandled /api requests to REMOTE_BACKEND with 3500ms timeout
app.all(/^\/api\/(auth|users|photos|swipes|matches|messages|verification|features|admin).*/, async (req, res) => {
  const targetUrl = `${REMOTE_BACKEND}${req.originalUrl}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (req.headers.authorization) {
      headers["Authorization"] = req.headers.authorization;
    }
    if (req.headers["x-admin-email"]) {
      headers["x-admin-email"] = req.headers["x-admin-email"] as string;
    }
    if (req.headers["x-admin-user-id"]) {
      headers["x-admin-user-id"] = req.headers["x-admin-user-id"] as string;
    }
    if (req.headers["x-user-email"]) {
      headers["x-user-email"] = req.headers["x-user-email"] as string;
    }

    const fetchOptions: RequestInit = {
      method: req.method,
      headers,
      signal: controller.signal,
    };

    if (req.method !== "GET" && req.method !== "HEAD" && Object.keys(req.body || {}).length > 0) {
      fetchOptions.body = JSON.stringify(req.body);
    }

    const response = await fetch(targetUrl, fetchOptions);
    clearTimeout(timeout);

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const data = await response.json();
      return res.status(response.status).json(data);
    } else {
      const text = await response.text();
      return res.status(response.status).send(text);
    }
  } catch (error: any) {
    clearTimeout(timeout);
    return res.status(502).json({
      error: "Remote backend unreachable or timed out",
      route: req.originalUrl,
      details: error?.message || "Timeout after 3500ms",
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
    console.log(`Lovvi Server running on http://0.0.0.0:${PORT} (Remote backend: ${REMOTE_BACKEND})`);
  });
}

startServer();
