-- =========================================================
-- LOVVI DATING APP - PRODUCTION POSTGRESQL SCHEMA
-- =========================================================

-- Extensión para generar UUIDs si se requiere
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABLA DE USUARIOS (USERS)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    age INT NOT NULL CHECK (age >= 18),
    gender VARCHAR(30) NOT NULL,
    city VARCHAR(100) NOT NULL DEFAULT 'La Habana',
    country VARCHAR(100) NOT NULL DEFAULT 'Cuba',
    flag_emoji VARCHAR(10) DEFAULT '🇨🇺',
    occupation VARCHAR(100) DEFAULT 'Profesional',
    bio TEXT DEFAULT '',
    photos TEXT[] DEFAULT ARRAY[]::TEXT[],
    interests TEXT[] DEFAULT ARRAY[]::TEXT[],
    relationship_goal VARCHAR(100) DEFAULT 'Conocer gente',
    latitude DOUBLE PRECISION DEFAULT 23.1136,
    longitude DOUBLE PRECISION DEFAULT -82.3666,
    verified BOOLEAN DEFAULT false,
    is_gold BOOLEAN DEFAULT false,
    is_admin BOOLEAN DEFAULT false,
    likes_count INT DEFAULT 0,
    boosts_count INT DEFAULT 0,
    is_boosted BOOLEAN DEFAULT false,
    boost_expires_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(20) DEFAULT 'active', -- active, suspended, deleted
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. TABLA DE SWIPES (LIKES / DISLIKES / SUPERLIKES)
CREATE TABLE IF NOT EXISTS swipes (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    direction VARCHAR(20) NOT NULL, -- 'right' (like), 'left' (pass), 'up' (superlike)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_user_target_swipe UNIQUE (user_id, target_id)
);

-- 3. TABLA DE MATCHES
CREATE TABLE IF NOT EXISTS matches (
    id VARCHAR(64) PRIMARY KEY,
    user_1 VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_2 VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    is_super_match BOOLEAN DEFAULT false,
    status VARCHAR(20) DEFAULT 'active', -- active, unmarched, blocked
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_match_pair UNIQUE (user_1, user_2)
);

-- 4. TABLA DE MENSAJES (MESSAGES)
CREATE TABLE IF NOT EXISTS messages (
    id VARCHAR(64) PRIMARY KEY,
    match_id VARCHAR(64) NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    sender_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    type VARCHAR(30) DEFAULT 'text', -- text, photo, audio, icebreaker
    media_url TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABLA DE VISITAS A PERFILES (VISITS)
CREATE TABLE IF NOT EXISTS visits (
    id VARCHAR(64) PRIMARY KEY,
    visitor_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    visited_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. TABLA DE REPORTES Y MODERACIÓN (REPORTS)
CREATE TABLE IF NOT EXISTS reports (
    id VARCHAR(64) PRIMARY KEY,
    reporter_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reported_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reason VARCHAR(100) NOT NULL,
    details TEXT,
    status VARCHAR(30) DEFAULT 'pending', -- pending, reviewed, dismissed, banned
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. TABLA DE USUARIOS BLOQUEADOS (BLOCKS)
CREATE TABLE IF NOT EXISTS blocks (
    id VARCHAR(64) PRIMARY KEY,
    blocker_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blocked_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_block_pair UNIQUE (blocker_id, blocked_id)
);

-- ÍNDICES PARA RENDIMIENTO ÓPTIMO
CREATE INDEX IF NOT EXISTS idx_swipes_user ON swipes(user_id);
CREATE INDEX IF NOT EXISTS idx_swipes_target ON swipes(target_id);
CREATE INDEX IF NOT EXISTS idx_matches_users ON matches(user_1, user_2);
CREATE INDEX IF NOT EXISTS idx_messages_match ON messages(match_id, created_at);
CREATE INDEX IF NOT EXISTS idx_visits_visited ON visits(visited_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
