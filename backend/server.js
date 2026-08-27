const express = require('express');
const crypto = require('crypto');
const path = require('path');
const db = require('./db/index.js');
try {
  require('dotenv').config();
} catch (e) {
  // dotenv optional
}

const app = express();
const PORT = process.env.PORT || 9000;
const HOST = process.env.HOST || '0.0.0.0';

// Configuración de CORS Total para clientes remotos en cualquier IP/dominio
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, x-user-email, x-admin-email');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// ----------------------------------------------------
// UTILIDADES DE AUTENTICACIÓN Y TOKENS JWT SEGUROS
// ----------------------------------------------------
const JWT_SECRET = process.env.JWT_SECRET || 'lovvi_production_secret_key_2026';

function hashPassword(pwd) {
  return crypto.createHash('sha256').update(String(pwd || '')).digest('hex');
}

function generateToken(userId, email) {
  const payload = Buffer.from(JSON.stringify({ userId, email, timestamp: Date.now() })).toString('base64');
  const signature = crypto.createHmac('sha256', JWT_SECRET).update(payload).digest('hex');
  return `lovvi_${payload}.${signature}`;
}

function verifyToken(authHeader) {
  if (!authHeader) return null;
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token.startsWith('lovvi_')) return null;

  try {
    const parts = token.slice(6).split('.');
    if (parts.length !== 2) return null;
    const [payloadBase64, signature] = parts;
    const expectedSignature = crypto.createHmac('sha256', JWT_SECRET).update(payloadBase64).digest('hex');
    if (signature !== expectedSignature) return null;

    const payload = JSON.parse(Buffer.from(payloadBase64, 'base64').toString('utf-8'));
    return payload;
  } catch (err) {
    return null;
  }
}

// Middleware de Autenticación
async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  const decoded = verifyToken(authHeader);
  if (!decoded || !decoded.userId) {
    return res.status(401).json({ error: 'No autorizado: Token ausente o inválido' });
  }

  try {
    const result = await db.query(
      'SELECT id, name, email, age, gender, city, country, flag_emoji AS "flagEmoji", occupation, bio, photos, interests, relationship_goal AS "relationshipGoal", latitude, longitude, verified, is_gold AS "isGold", is_admin AS "isAdmin", likes_count AS "likesCount", is_boosted AS "isBoosted", created_at AS "createdAt" FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Usuario no encontrado o sesión expirada' });
    }

    req.user = result.rows[0];
    next();
  } catch (err) {
    console.error('Error en middleware auth:', err.message);
    res.status(500).json({ error: 'Error al verificar autenticación en base de datos' });
  }
}

// ----------------------------------------------------
// RUTAS DE LA API REST (POSTGRESQL PURO)
// ----------------------------------------------------

// 1. Health check & estado de conexión PostgreSQL
app.get('/api/health', async (req, res) => {
  let dbStatus = 'disconnected';
  let usersCount = 0;
  let matchesCount = 0;

  try {
    const uRes = await db.query('SELECT COUNT(*) AS total FROM users');
    const mRes = await db.query('SELECT COUNT(*) AS total FROM matches');
    usersCount = parseInt(uRes.rows[0]?.total || 0, 10);
    matchesCount = parseInt(mRes.rows[0]?.total || 0, 10);
    dbStatus = 'connected';
  } catch (err) {
    dbStatus = 'error: ' + err.message;
  }

  res.json({
    ok: true,
    engine: 'PostgreSQL',
    db_status: dbStatus,
    version: '2.0.0',
    server: 'Lovvi REST API (PostgreSQL)',
    users_count: usersCount,
    matches_count: matchesCount,
    uptime_seconds: Math.floor(process.uptime())
  });
});

// 2. Registro de Usuario Real en PostgreSQL
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name, age, gender, city, country, flagEmoji, occupation, bio, photos, interests, relationshipGoal } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Campos obligatorios: email, password y name' });
  }

  const cleanEmail = email.toLowerCase().trim();
  const pwdHash = hashPassword(password);
  const userId = `usr_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  try {
    // Comprobar si ya existe el correo
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [cleanEmail]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'El correo electrónico ya se encuentra registrado' });
    }

    const safePhotos = Array.isArray(photos) && photos.length > 0 ? photos : [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80'
    ];
    const safeInterests = Array.isArray(interests) ? interests : ['Música', 'Viajes', 'Amistad'];

    const insertQuery = `
      INSERT INTO users (
        id, name, email, password_hash, age, gender, city, country, flag_emoji,
        occupation, bio, photos, interests, relationship_goal, latitude, longitude,
        verified, is_gold, likes_count, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, NOW())
      RETURNING id, name, email, age, gender, city, country, flag_emoji AS "flagEmoji", occupation, bio, photos, interests, relationship_goal AS "relationshipGoal", verified, is_gold AS "isGold", likes_count AS "likesCount", created_at AS "createdAt"
    `;

    const values = [
      userId,
      name.trim(),
      cleanEmail,
      pwdHash,
      Number(age) || 25,
      gender || 'No especificado',
      city || 'La Habana',
      country || 'Cuba',
      flagEmoji || '🇨🇺',
      occupation || 'Profesional',
      bio || '¡Hola! Estoy usando Lovvi para conectar con personas increíbles.',
      safePhotos,
      safeInterests,
      relationshipGoal || 'Conocer gente',
      23.1136,
      -82.3666,
      true,
      false,
      0
    ];

    const result = await db.query(insertQuery, values);
    const createdUser = result.rows[0];
    const token = generateToken(createdUser.id, createdUser.email);

    res.status(201).json({
      success: true,
      token,
      user: createdUser
    });
  } catch (err) {
    console.error('Error registrando usuario en PostgreSQL:', err.message);
    res.status(500).json({ error: 'Error al registrar el usuario en PostgreSQL: ' + err.message });
  }
});

// 3. Inicio de Sesión Real
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'email y password requeridos' });
  }

  const cleanEmail = email.toLowerCase().trim();
  const pwdHash = hashPassword(password);

  try {
    const result = await db.query(
      `SELECT id, name, email, age, gender, city, country, flag_emoji AS "flagEmoji", occupation, bio, photos, interests, relationship_goal AS "relationshipGoal", latitude, longitude, verified, is_gold AS "isGold", is_admin AS "isAdmin", likes_count AS "likesCount", created_at AS "createdAt"
       FROM users WHERE email = $1 AND password_hash = $2`,
      [cleanEmail, pwdHash]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }

    const user = result.rows[0];
    const token = generateToken(user.id, user.email);

    res.json({
      success: true,
      token,
      user
    });
  } catch (err) {
    console.error('Error al iniciar sesión:', err.message);
    res.status(500).json({ error: 'Error de base de datos al autenticar' });
  }
});

// 4. Perfil del Usuario Autenticado
app.get('/api/users/me', requireAuth, (req, res) => {
  res.json({ success: true, user: req.user });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ success: true, user: req.user });
});

// 5. Actualizar Perfil en PostgreSQL
app.put('/api/users/me', requireAuth, async (req, res) => {
  const { name, age, gender, city, country, flagEmoji, occupation, bio, photos, interests, relationshipGoal } = req.body;
  const myId = req.user.id;

  try {
    const updateQuery = `
      UPDATE users SET
        name = COALESCE($1, name),
        age = COALESCE($2, age),
        gender = COALESCE($3, gender),
        city = COALESCE($4, city),
        country = COALESCE($5, country),
        flag_emoji = COALESCE($6, flag_emoji),
        occupation = COALESCE($7, occupation),
        bio = COALESCE($8, bio),
        photos = COALESCE($9, photos),
        interests = COALESCE($10, interests),
        relationship_goal = COALESCE($11, relationship_goal),
        updated_at = NOW()
      WHERE id = $12
      RETURNING id, name, email, age, gender, city, country, flag_emoji AS "flagEmoji", occupation, bio, photos, interests, relationship_goal AS "relationshipGoal", verified, is_gold AS "isGold", likes_count AS "likesCount", updated_at AS "updatedAt"
    `;

    const values = [
      name || null,
      age ? Number(age) : null,
      gender || null,
      city || null,
      country || null,
      flagEmoji || null,
      occupation || null,
      bio || null,
      photos || null,
      interests || null,
      relationshipGoal || null,
      myId
    ];

    const result = await db.query(updateQuery, values);
    res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    console.error('Error actualizando perfil:', err.message);
    res.status(500).json({ error: 'Error al actualizar perfil en PostgreSQL' });
  }
});

// 6. Descubrir Candidatos Reales (Excluyendo los ya swiped o bloqueados)
app.get('/api/discover', requireAuth, async (req, res) => {
  const myId = req.user.id;

  try {
    const discoverQuery = `
      SELECT 
        u.id, u.name, u.age, u.gender, u.city, u.country, u.flag_emoji AS "flagEmoji",
        u.occupation, u.bio, u.photos, u.interests, u.relationship_goal AS "relationshipGoal",
        u.verified, u.is_gold AS "isGold", u.likes_count AS "likesCount", u.is_boosted AS "isBoosted"
      FROM users u
      WHERE u.id != $1
        AND u.status = 'active'
        AND u.id NOT IN (SELECT target_id FROM swipes WHERE user_id = $1)
        AND u.id NOT IN (SELECT blocked_id FROM blocks WHERE blocker_id = $1)
        AND u.id NOT IN (SELECT blocker_id FROM blocks WHERE blocked_id = $1)
      ORDER BY u.is_boosted DESC, u.created_at DESC
      LIMIT 50
    `;

    const result = await db.query(discoverQuery, [myId]);
    const candidates = result.rows.map(c => ({
      ...c,
      distanceKm: Math.floor(Math.random() * 15) + 2
    }));

    res.json({ success: true, candidates, profiles: candidates });
  } catch (err) {
    console.error('Error al obtener candidatos para discover:', err.message);
    res.status(500).json({ error: 'Error en base de datos al cargar candidatos' });
  }
});

// 7. Acción de Swipe / Like / Superlike Real con Match en PostgreSQL
app.post('/api/swipes', requireAuth, async (req, res) => {
  const { targetId, direction } = req.body;
  if (!targetId || !direction) {
    return res.status(400).json({ error: 'targetId y direction son requeridos' });
  }

  const myId = req.user.id;
  const swipeId = `sw_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  try {
    // 1. Guardar o actualizar swipe
    await db.query(
      `INSERT INTO swipes (id, user_id, target_id, direction, created_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (user_id, target_id) DO UPDATE SET direction = $4, created_at = NOW()`,
      [swipeId, myId, targetId, direction]
    );

    let isMatch = false;
    let matchId = null;

    // 2. Si es Like ('right') o Superlike ('up'), verificar si el otro usuario ya le dio like
    if (direction === 'right' || direction === 'up') {
      const reciprocal = await db.query(
        `SELECT id, direction FROM swipes 
         WHERE user_id = $1 AND target_id = $2 AND direction IN ('right', 'up')`,
        [targetId, myId]
      );

      if (reciprocal.rows.length > 0 || direction === 'up') {
        isMatch = true;
        matchId = `m_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
        const u1 = myId < targetId ? myId : targetId;
        const u2 = myId < targetId ? targetId : myId;

        await db.query(
          `INSERT INTO matches (id, user_1, user_2, is_super_match, created_at)
           VALUES ($1, $2, $3, $4, NOW())
           ON CONFLICT (user_1, user_2) DO NOTHING`,
          [matchId, u1, u2, direction === 'up']
        );
      }
    }

    res.json({
      success: true,
      isMatch,
      matchId,
      message: isMatch ? '¡Es un Match!' : 'Swipe guardado en base de datos'
    });
  } catch (err) {
    console.error('Error registrando swipe:', err.message);
    res.status(500).json({ error: 'Error al registrar el swipe en PostgreSQL' });
  }
});

// 8. Deshacer último Swipe (Rewind)
app.post('/api/features/rewind', requireAuth, async (req, res) => {
  const myId = req.user.id;

  try {
    const latestSwipe = await db.query(
      `SELECT id, target_id FROM swipes WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [myId]
    );

    if (latestSwipe.rows.length > 0) {
      const { id, target_id } = latestSwipe.rows[0];
      await db.query('DELETE FROM swipes WHERE id = $1', [id]);
      await db.query(
        'DELETE FROM matches WHERE (user_1 = $1 AND user_2 = $2) OR (user_1 = $2 AND user_2 = $1)',
        [myId, target_id]
      );
      return res.json({ success: true, message: 'Último swipe deshecho con éxito' });
    }

    res.json({ success: true, message: 'No hay swipes recientes para deshacer' });
  } catch (err) {
    console.error('Error al deshacer swipe:', err.message);
    res.status(500).json({ error: 'Error al deshacer swipe en PostgreSQL' });
  }
});

// 9. Obtener Matches y Conversaciones Reales
app.get('/api/matches', requireAuth, async (req, res) => {
  const myId = req.user.id;

  try {
    const matchesQuery = `
      SELECT 
        m.id AS match_id,
        m.created_at AS match_created_at,
        m.is_super_match,
        u.id AS other_user_id,
        u.name,
        u.photos,
        u.age,
        u.city,
        u.flag_emoji AS "flagEmoji",
        u.verified
      FROM matches m
      JOIN users u ON (u.id = CASE WHEN m.user_1 = $1 THEN m.user_2 ELSE m.user_1 END)
      WHERE (m.user_1 = $1 OR m.user_2 = $1)
        AND m.status = 'active'
      ORDER BY m.created_at DESC
    `;

    const result = await db.query(matchesQuery, [myId]);

    // Para cada match, obtener el último mensaje y mensajes
    const conversations = await Promise.all(
      result.rows.map(async (row) => {
        const msgRes = await db.query(
          `SELECT id, sender_id, text, type, media_url, is_read, created_at AS "timestamp"
           FROM messages
           WHERE match_id = $1
           ORDER BY created_at ASC`,
          [row.match_id]
        );

        const messages = msgRes.rows.map(msg => ({
          id: msg.id,
          text: msg.text,
          timestamp: msg.timestamp,
          isMine: msg.sender_id === myId,
          type: msg.type || 'text',
          mediaUrl: msg.media_url
        }));

        const lastMsg = messages[messages.length - 1];

        return {
          id: row.match_id,
          candidate: {
            id: row.other_user_id,
            name: row.name,
            photos: row.photos || ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'],
            age: row.age,
            city: row.city,
            flagEmoji: row.flagEmoji,
            verified: row.verified
          },
          lastMessage: lastMsg ? lastMsg.text : '¡Han hecho Match! Envíale un saludo.',
          lastMessageTime: lastMsg ? lastMsg.timestamp : row.match_created_at,
          unread: messages.some(msg => !msg.isMine && !msg.is_read),
          messages
        };
      })
    );

    res.json({ success: true, conversations, matches: conversations });
  } catch (err) {
    console.error('Error al obtener matches:', err.message);
    res.status(500).json({ error: 'Error al consultar matches en PostgreSQL' });
  }
});

// 10. Mensajería de un Match Real
app.get('/api/messages/:matchId', requireAuth, async (req, res) => {
  const { matchId } = req.params;
  const myId = req.user.id;

  try {
    const result = await db.query(
      `SELECT id, sender_id, text, type, media_url AS "mediaUrl", created_at AS "timestamp"
       FROM messages WHERE match_id = $1 ORDER BY created_at ASC`,
      [matchId]
    );

    const messages = result.rows.map(m => ({
      id: m.id,
      text: m.text,
      timestamp: m.timestamp,
      isMine: m.sender_id === myId,
      type: m.type || 'text',
      mediaUrl: m.mediaUrl
    }));

    res.json({ success: true, messages });
  } catch (err) {
    console.error('Error al obtener mensajes:', err.message);
    res.status(500).json({ error: 'Error en PostgreSQL al obtener mensajes' });
  }
});

app.post('/api/messages/:matchId', requireAuth, async (req, res) => {
  const { matchId } = req.params;
  const { text, type, mediaUrl } = req.body;
  const myId = req.user.id;

  if (!text) {
    return res.status(400).json({ error: 'El contenido del mensaje es requerido' });
  }

  const msgId = `msg_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  try {
    const insertQuery = `
      INSERT INTO messages (id, match_id, sender_id, text, type, media_url, is_read, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, false, NOW())
      RETURNING id, sender_id, text, type, media_url AS "mediaUrl", created_at AS "timestamp"
    `;

    const result = await db.query(insertQuery, [
      msgId,
      matchId,
      myId,
      text.trim(),
      type || 'text',
      mediaUrl || null
    ]);

    const createdMsg = result.rows[0];

    res.status(201).json({
      success: true,
      message: {
        id: createdMsg.id,
        text: createdMsg.text,
        timestamp: createdMsg.timestamp,
        isMine: true,
        type: createdMsg.type,
        mediaUrl: createdMsg.mediaUrl
      }
    });
  } catch (err) {
    console.error('Error enviando mensaje:', err.message);
    res.status(500).json({ error: 'Error al guardar mensaje en PostgreSQL' });
  }
});

// 11. Quién te ha dado Like Real
app.get('/api/features/likes-you', requireAuth, async (req, res) => {
  const myId = req.user.id;

  try {
    const likesQuery = `
      SELECT u.id, u.name, u.age, u.gender, u.city, u.country, u.flag_emoji AS "flagEmoji",
             u.occupation, u.bio, u.photos, u.interests, u.relationship_goal AS "relationshipGoal",
             u.verified, u.is_gold AS "isGold", s.created_at AS "likedAt"
      FROM swipes s
      JOIN users u ON u.id = s.user_id
      WHERE s.target_id = $1 AND s.direction IN ('right', 'up')
      ORDER BY s.created_at DESC
    `;

    const result = await db.query(likesQuery, [myId]);
    res.json({ success: true, count: result.rows.length, likes: result.rows });
  } catch (err) {
    console.error('Error al obtener likes:', err.message);
    res.status(500).json({ error: 'Error al consultar likes en PostgreSQL' });
  }
});

// 12. Activar Boost
app.post('/api/features/boost', requireAuth, async (req, res) => {
  const myId = req.user.id;

  try {
    await db.query(
      `UPDATE users SET 
        is_boosted = true,
        boosts_count = boosts_count + 1,
        boost_expires_at = NOW() + INTERVAL '30 minutes'
       WHERE id = $1`,
      [myId]
    );

    res.json({
      success: true,
      message: '¡Tu perfil tiene Boost activado durante los próximos 30 minutos!'
    });
  } catch (err) {
    console.error('Error activando boost:', err.message);
    res.status(500).json({ error: 'Error al activar boost' });
  }
});

// 13. Registrar Visita a Perfil
app.post('/api/features/visit', requireAuth, async (req, res) => {
  const { targetId } = req.body;
  if (!targetId) return res.status(400).json({ error: 'targetId requerido' });

  const myId = req.user.id;
  const visitId = `vis_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  try {
    await db.query(
      'INSERT INTO visits (id, visitor_id, visited_id, created_at) VALUES ($1, $2, $3, NOW())',
      [visitId, myId, targetId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error registrando visita' });
  }
});

// 14. Reportar Usuario
app.post('/api/features/report', requireAuth, async (req, res) => {
  const { targetId, reason, details } = req.body;
  if (!targetId || !reason) return res.status(400).json({ error: 'targetId y reason requeridos' });

  const reportId = `rep_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  try {
    await db.query(
      'INSERT INTO reports (id, reporter_id, reported_user_id, reason, details, status, created_at) VALUES ($1, $2, $3, $4, $5, $6, NOW())',
      [reportId, req.user.id, targetId, reason, details || '', 'pending']
    );
    res.json({ success: true, message: 'Reporte registrado para revisión de seguridad' });
  } catch (err) {
    res.status(500).json({ error: 'Error guardando reporte' });
  }
});

// 15. Bloquear Usuario
app.post('/api/features/block', requireAuth, async (req, res) => {
  const { targetId } = req.body;
  if (!targetId) return res.status(400).json({ error: 'targetId requerido' });

  const blockId = `blk_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  try {
    await db.query(
      `INSERT INTO blocks (id, blocker_id, blocked_id, created_at) VALUES ($1, $2, $3, NOW())
       ON CONFLICT (blocker_id, blocked_id) DO NOTHING`,
      [blockId, req.user.id, targetId]
    );
    res.json({ success: true, message: 'Usuario bloqueado correctamente' });
  } catch (err) {
    res.status(500).json({ error: 'Error bloqueando usuario' });
  }
});

// 16. Panel de Administración y Estadísticas
app.get('/api/admin/stats', requireAuth, async (req, res) => {
  try {
    const usersCount = await db.query('SELECT COUNT(*) AS total FROM users');
    const matchesCount = await db.query('SELECT COUNT(*) AS total FROM matches');
    const messagesCount = await db.query('SELECT COUNT(*) AS total FROM messages');
    const reportsCount = await db.query("SELECT COUNT(*) AS total FROM reports WHERE status = 'pending'");

    res.json({
      success: true,
      totalUsers: parseInt(usersCount.rows[0]?.total || 0, 10),
      activeMatches: parseInt(matchesCount.rows[0]?.total || 0, 10),
      messagesCount: parseInt(messagesCount.rows[0]?.total || 0, 10),
      pendingReports: parseInt(reportsCount.rows[0]?.total || 0, 10),
      dbEngine: 'PostgreSQL'
    });
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener estadísticas de administración' });
  }
});

// Iniciar Servidor REST y verificar base de datos PostgreSQL
app.listen(PORT, HOST, async () => {
  console.log(`========================================================`);
  console.log(`🚀 LOVVI PRODUCTION REST API SERVER (PostgreSQL)`);
  console.log(`📡 URL Local: http://${HOST}:${PORT}`);
  console.log(`🌐 Acceso Remoto: http://<TU_IP_O_DOMINIO>:${PORT}`);
  console.log(`🗄️ Motor de BD: PostgreSQL`);
  console.log(`========================================================`);

  await db.initializeSchema();
});
