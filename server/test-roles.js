require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const connectDatabase = require('./config/database.js');
const User = require('./models/user.model.js');
const authService = require('./services/user.service.js');
const auth = require('./middleware/auth.middleware.js');
const notFound = require('./middleware/notFound.middleware.js');
const errorHandler = require('./middleware/error.middleware.js');
const {
  requireHouseholdMember,
  requireHouseholdAdmin,
} = require('./middleware/householdAccess.middleware.js');

let failed = 0;
const check = (name, ok, info) => {
  if (!ok) failed++;
  console.log(`${ok ? '✅' : '❌'} ${name}${ok ? '' : '  -> ' + JSON.stringify(info)}`);
};

async function run() {
  await connectDatabase();

  const app = express();
  app.use(express.json());
  app.get('/h/:householdId/view', auth, requireHouseholdMember,
    (req, res) => res.json({ role: req.membership.role }));
  app.post('/h/:householdId/manage', auth, requireHouseholdAdmin,
    (req, res) => res.json({ ok: true }));
  app.use(notFound);
  app.use(errorHandler);
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}`;

  const call = async (method, path, token) => {
    const res = await fetch(base + path, {
      method,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return { status: res.status, data: await res.json() };
  };

  const HOUSE_A = new mongoose.Types.ObjectId().toString();
  const HOUSE_B = new mongoose.Types.ObjectId().toString();
  const stamp = Date.now();
  const mk = async (label) => {
    const email = `roles_${label}_${stamp}@test.com`;
    const { user, token } = await authService.register({
      userName: label, email, password: '12345678',
    });
    return { id: user._id, token };
  };

  const admin = await mk('admin');
  const member = await mk('member');
  const outsider = await mk('outsider');
  const ids = [admin.id, member.id, outsider.id];

  try {
    await User.updateOne({ _id: admin.id }, { $push: { householdList: { householdId: HOUSE_A, role: 'admin' } } });
    await User.updateOne({ _id: member.id }, { $push: { householdList: { householdId: HOUSE_A, role: 'member' } } });

    let r;
    r = await call('GET', `/h/${HOUSE_A}/view`);
    check('בלי token: 401', r.status === 401, r);

    r = await call('GET', `/h/${HOUSE_A}/view`, admin.token);
    check('מורשה רואה את משק הבית (200, role=admin)', r.status === 200 && r.data.role === 'admin', r);
    r = await call('POST', `/h/${HOUSE_A}/manage`, admin.token);
    check('מורשה מבצע פעולת ניהול (200)', r.status === 200, r);

    r = await call('GET', `/h/${HOUSE_A}/view`, member.token);
    check('מציע רואה את משק הבית (200, role=member)', r.status === 200 && r.data.role === 'member', r);
    r = await call('POST', `/h/${HOUSE_A}/manage`, member.token);
    check('מציע חסום מפעולת ניהול (403)', r.status === 403, r);

    r = await call('GET', `/h/${HOUSE_A}/view`, outsider.token);
    check('לא חבר חסום מצפייה (403)', r.status === 403, r);
    r = await call('POST', `/h/${HOUSE_A}/manage`, outsider.token);
    check('לא חבר חסום מניהול (403)', r.status === 403, r);

    r = await call('POST', `/h/${HOUSE_B}/manage`, admin.token);
    check('מורשה של משק בית A חסום במשק בית B (403)', r.status === 403, r);

    r = await call('GET', `/h/not-an-id/view`, admin.token);
    check('householdId לא תקין (403)', r.status === 403, r);
  } finally {
    await User.deleteMany({ _id: { $in: ids } });
    server.close();
    await mongoose.disconnect();
  }

  console.log(failed === 0 ? '\n🎉 כל הבדיקות עברו' : `\n⚠️ ${failed} בדיקות נכשלו`);
  process.exitCode = failed ? 1 : 0;
}

run().catch((e) => {
  console.error('הבדיקה קרסה:', e.message);
  process.exitCode = 1;
});