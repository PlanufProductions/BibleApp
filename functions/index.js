const admin = require('firebase-admin');
const { onRequest } = require('firebase-functions/v2/https');
const { logger } = require('firebase-functions');

admin.initializeApp();

const ALLOWED_ORIGINS = new Set([
  'https://chipbutt.github.io',
  'https://jameschipbutt.github.io',
  'https://planufproductions-d1484.web.app',
  'https://planufproductions-d1484.firebaseapp.com',
]);

function sendCors(req, res) {
  const origin = req.headers.origin;
  if (origin && (ALLOWED_ORIGINS.has(origin) || origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1'))) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
  }
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
}

async function requireAdmin(req) {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer (.+)$/);
  if (!match) throw new Error('Missing Firebase ID token.');

  const decoded = await admin.auth().verifyIdToken(match[1]);
  const db = admin.firestore();

  let userDoc = null;
  const byUid = await db.collection('usersByUid').doc(decoded.uid).get();
  if (byUid.exists) userDoc = byUid.data();

  if (!userDoc) {
    const byUserUid = await db.collection('users').where('firebaseAuthUid', '==', decoded.uid).limit(1).get();
    if (!byUserUid.empty) userDoc = byUserUid.docs[0].data();
  }

  if (!userDoc || userDoc.role !== 'Admin' || userDoc.active === false || userDoc.loginEnabled === false) {
    throw new Error('Only active Planuf admin users can change staff authentication records.');
  }

  return { decoded, userDoc };
}

function getPayload(req) {
  return typeof req.body === 'object' && req.body ? req.body : {};
}

function requireUid(payload) {
  const uid = String(payload.firebaseAuthUid || '').trim();
  if (!uid) throw new Error('Missing firebaseAuthUid.');
  return uid;
}

async function updateFirestoreArchiveState({ payload, action, caller }) {
  const db = admin.firestore();
  const now = admin.firestore.FieldValue.serverTimestamp();
  const profileId = String(payload.profileId || '').trim();
  const linkedUserId = String(payload.linkedUserId || '').trim();
  const firebaseAuthUid = String(payload.firebaseAuthUid || '').trim();
  const batch = db.batch();

  if (profileId) {
    const profileRef = db.collection('profiles').doc(profileId);
    if (action === 'archive') {
      batch.set(profileRef, { active: false, status: 'archived', loginEnabled: false, archivedAt: now, archivedBy: caller.userDoc.id || caller.decoded.uid, updatedAt: now }, { merge: true });
    } else if (action === 'restore') {
      batch.set(profileRef, { active: true, status: 'active', loginEnabled: true, restoredAt: now, restoredBy: caller.userDoc.id || caller.decoded.uid, updatedAt: now }, { merge: true });
    }
  }

  const userIds = new Set();
  if (linkedUserId) userIds.add(linkedUserId);
  if (firebaseAuthUid) {
    const byUid = await db.collection('usersByUid').doc(firebaseAuthUid).get();
    if (byUid.exists && byUid.data().userId) userIds.add(byUid.data().userId);
    const byUserUid = await db.collection('users').where('firebaseAuthUid', '==', firebaseAuthUid).get();
    byUserUid.forEach((doc) => userIds.add(doc.id));
  }

  for (const userId of userIds) {
    const ref = db.collection('users').doc(userId);
    if (action === 'archive') {
      batch.set(ref, { active: false, loginEnabled: false, archivedAt: now, archivedBy: caller.userDoc.id || caller.decoded.uid }, { merge: true });
    } else if (action === 'restore') {
      batch.set(ref, { active: true, loginEnabled: true, restoredAt: now, restoredBy: caller.userDoc.id || caller.decoded.uid }, { merge: true });
    }
  }

  await batch.commit();
}

async function deleteFirestoreRecords({ payload }) {
  const db = admin.firestore();
  const profileId = String(payload.profileId || '').trim();
  const linkedUserId = String(payload.linkedUserId || '').trim();
  const firebaseAuthUid = String(payload.firebaseAuthUid || '').trim();
  const batch = db.batch();

  if (profileId) batch.delete(db.collection('profiles').doc(profileId));
  if (linkedUserId) batch.delete(db.collection('users').doc(linkedUserId));
  if (firebaseAuthUid) batch.delete(db.collection('usersByUid').doc(firebaseAuthUid));

  if (firebaseAuthUid) {
    const users = await db.collection('users').where('firebaseAuthUid', '==', firebaseAuthUid).get();
    users.forEach((doc) => batch.delete(doc.ref));
  }

  if (profileId) {
    const usersByProfile = await db.collection('users').where('profileId', '==', profileId).get();
    usersByProfile.forEach((doc) => batch.delete(doc.ref));
  }

  await batch.commit();
}

function makeHandler(action) {
  return onRequest({ region: 'us-central1', cors: false }, async (req, res) => {
    sendCors(req, res);
    if (req.method === 'OPTIONS') return res.status(204).send('');
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST only.' });

    try {
      const caller = await requireAdmin(req);
      const payload = getPayload(req);
      const uid = requireUid(payload);

      if (action === 'delete') {
        await admin.auth().deleteUser(uid);
        await deleteFirestoreRecords({ payload });
        return res.json({ ok: true, action: 'delete', firebaseAuthUid: uid });
      }

      if (action === 'archive') {
        await admin.auth().updateUser(uid, { disabled: true });
        await updateFirestoreArchiveState({ payload, action: 'archive', caller });
        return res.json({ ok: true, action: 'archive', firebaseAuthUid: uid });
      }

      if (action === 'restore') {
        await admin.auth().updateUser(uid, { disabled: false });
        await updateFirestoreArchiveState({ payload, action: 'restore', caller });
        return res.json({ ok: true, action: 'restore', firebaseAuthUid: uid });
      }

      return res.status(400).json({ ok: false, error: 'Unknown action.' });
    } catch (error) {
      logger.error(`Planuf ${action} staff user action failed`, error);
      return res.status(400).json({ ok: false, error: error.message || 'Admin user action failed.' });
    }
  });
}

exports.deleteStaffUser = makeHandler('delete');
exports.archiveStaffUser = makeHandler('archive');
exports.restoreStaffUser = makeHandler('restore');
