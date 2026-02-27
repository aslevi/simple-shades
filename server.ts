import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import { randomUUID } from 'crypto';
import { google } from 'googleapis';
import path from 'path';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize SQLite Database
const dbPath = process.env.NODE_ENV === 'production' ? '/tmp/shades.db' : 'shades.db';
const db = new Database(dbPath);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT,
    phone TEXT,
    status TEXT DEFAULT 'New',
    issues TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS windows (
    id TEXT PRIMARY KEY,
    client_id TEXT,
    room TEXT,
    width REAL,
    height REAL,
    mount TEXT,
    roll TEXT,
    shade_type TEXT,
    fabric TEXT,
    cassette_shape TEXT,
    cassette_type TEXT,
    FOREIGN KEY(client_id) REFERENCES clients(id)
  );

  CREATE TABLE IF NOT EXISTS config (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

const getOAuthClient = () => {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    `${process.env.APP_URL}/auth/callback`
  );
};

// --- Google OAuth Routes ---

app.get('/api/auth/google/url', (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(400).json({ error: 'Google OAuth credentials not configured in environment.' });
  }
  const oauth2Client = getOAuthClient();
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/userinfo.email'
    ]
  });
  res.json({ url });
});

app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const { code } = req.query;
  try {
    const oauth2Client = getOAuthClient();
    const { tokens } = await oauth2Client.getToken(code as string);
    oauth2Client.setCredentials(tokens);

    if (tokens.refresh_token) {
      db.prepare('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)').run('google_refresh_token', tokens.refresh_token);
    }

    // Get user email
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();
    if (userInfo.data.email) {
      db.prepare('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)').run('google_admin_email', userInfo.data.email);
    }

    // Check if we already have a sheet
    const existingSheet = db.prepare('SELECT value FROM config WHERE key = ?').get('google_sheet_id') as any;
    if (!existingSheet || !existingSheet.value) {
      // Create a new sheet
      const sheets = google.sheets({ version: 'v4', auth: oauth2Client });
      const spreadsheet = await sheets.spreadsheets.create({
        requestBody: {
          properties: { title: 'Simple Shades Orders' },
          sheets: [{ properties: { title: 'Orders' } }]
        }
      });
      
      const sheetId = spreadsheet.data.spreadsheetId;
      if (sheetId) {
        db.prepare('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)').run('google_sheet_id', sheetId);
        
        // Add headers
        await sheets.spreadsheets.values.update({
          spreadsheetId: sheetId,
          range: 'Orders!A1:M1',
          valueInputOption: 'USER_ENTERED',
          requestBody: {
            values: [['Date', 'Client Name', 'Email', 'Phone', 'Room', 'Width', 'Height', 'Mount', 'Roll', 'Shade Type', 'Fabric', 'Cassette Shape', 'Cassette Finish']]
          }
        });
      }
    }

    res.send(`
      <html><body><script>
        if (window.opener) {
          window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
          window.close();
        } else {
          window.location.href = '/admin';
        }
      </script><p>Connected successfully! You can close this window.</p></body></html>
    `);
  } catch (error) {
    console.error('OAuth Error:', error);
    res.status(500).send('Authentication failed');
  }
});

app.get('/api/admin/google-status', (req, res) => {
  const emailRow = db.prepare('SELECT value FROM config WHERE key = ?').get('google_admin_email') as any;
  const sheetRow = db.prepare('SELECT value FROM config WHERE key = ?').get('google_sheet_id') as any;
  
  res.json({
    connected: !!emailRow,
    email: emailRow?.value,
    sheetUrl: sheetRow?.value ? `https://docs.google.com/spreadsheets/d/${sheetRow.value}/edit` : null
  });
});

app.post('/api/admin/google-disconnect', (req, res) => {
  db.prepare('DELETE FROM config WHERE key IN (?, ?, ?)').run('google_refresh_token', 'google_admin_email', 'google_sheet_id');
  res.json({ success: true });
});

// --- Main App Routes ---

app.post('/api/orders', async (req, res) => {
  const { name, email, phone, windows } = req.body;
  
  if (!name || !windows || windows.length === 0) {
    return res.status(400).json({ error: 'Name and at least one window are required.' });
  }

  const clientId = randomUUID();
  
  const insertClient = db.prepare('INSERT INTO clients (id, name, email, phone) VALUES (?, ?, ?, ?)');
  const insertWindow = db.prepare(`
    INSERT INTO windows (id, client_id, room, width, height, mount, roll, shade_type, fabric, cassette_shape, cassette_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction(() => {
    insertClient.run(clientId, name, email || '', phone || '');
    for (const w of windows) {
      insertWindow.run(
        randomUUID(),
        clientId,
        w.room,
        w.width,
        w.height,
        w.mount,
        w.roll,
        w.shade_type,
        w.fabric,
        w.cassette_shape,
        w.cassette_type
      );
    }
  });

  try {
    transaction();
    res.json({ success: true, clientId });
    
    // --- Async Google Integration ---
    try {
      const refreshTokenRow = db.prepare('SELECT value FROM config WHERE key = ?').get('google_refresh_token') as any;
      const sheetIdRow = db.prepare('SELECT value FROM config WHERE key = ?').get('google_sheet_id') as any;
      const adminEmailRow = db.prepare('SELECT value FROM config WHERE key = ?').get('google_admin_email') as any;

      if (refreshTokenRow && refreshTokenRow.value) {
        const oauth2Client = getOAuthClient();
        oauth2Client.setCredentials({ refresh_token: refreshTokenRow.value });

        // 1. Append to Sheets
        if (sheetIdRow && sheetIdRow.value) {
          const sheets = google.sheets({ version: 'v4', auth: oauth2Client });
          const rows = windows.map((w: any) => [
            new Date().toLocaleDateString(),
            name, email || '', phone || '',
            w.room, w.width, w.height, w.mount, w.roll, w.shade_type, w.fabric || '', w.cassette_shape, w.cassette_type
          ]);
          
          await sheets.spreadsheets.values.append({
            spreadsheetId: sheetIdRow.value,
            range: 'Orders!A:M',
            valueInputOption: 'USER_ENTERED',
            requestBody: { values: rows }
          });
        }

        // 2. Send Email via Gmail
        if (adminEmailRow && adminEmailRow.value) {
          const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
          const subject = `New Order from ${name}`;
          const body = `You received a new order from ${name} (${email || 'No email provided'}).\n\nThey ordered ${windows.length} windows.\n\nCheck your admin dashboard or Google Sheet for details.`;
          
          const str = [
            "Content-Type: text/plain; charset=\"UTF-8\"\n",
            "MIME-Version: 1.0\n",
            `To: ${adminEmailRow.value}\n`,
            "Subject: " + subject + "\n\n",
            body
          ].join('');
          
          const encodedEmail = Buffer.from(str).toString("base64").replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
          
          await gmail.users.messages.send({
            userId: 'me',
            requestBody: { raw: encodedEmail }
          });
        }
      }
    } catch (googleErr) {
      console.error('Google integration failed (order still saved locally):', googleErr);
    }
    
  } catch (error) {
    console.error('Order submission error:', error);
    res.status(500).json({ error: 'Failed to submit order.' });
  }
});

app.get('/api/clients', (req, res) => {
  try {
    const clients = db.prepare('SELECT * FROM clients ORDER BY created_at DESC').all();
    const windows = db.prepare('SELECT * FROM windows').all();
    
    // Group windows by client_id
    const clientsWithWindows = clients.map(client => ({
      ...client,
      windows: windows.filter(w => w.client_id === client.id)
    }));
    
    res.json(clientsWithWindows);
  } catch (error) {
    console.error('Fetch clients error:', error);
    res.status(500).json({ error: 'Failed to fetch clients.' });
  }
});

app.patch('/api/clients/:id', (req, res) => {
  const { id } = req.params;
  const { status, issues } = req.body;
  
  try {
    if (status !== undefined) {
      db.prepare('UPDATE clients SET status = ? WHERE id = ?').run(status, id);
    }
    if (issues !== undefined) {
      db.prepare('UPDATE clients SET issues = ? WHERE id = ?').run(issues, id);
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Update client error:', error);
    res.status(500).json({ error: 'Failed to update client.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(process.cwd(), 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
