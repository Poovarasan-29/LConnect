import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from '../app.js';
import { sanitizeRequest } from '../middlewares/sanitize.js';
import { computeLearningStats, computeStreaks } from '../utils/learningStats.js';
import { hashToken } from '../utils/tokens.js';
import { normalizeVisibility, serializePublicUser, serializeSelfUser } from '../serializers/userSerializer.js';
import { serializePublicComment, serializePublicPost } from '../serializers/socialSerializer.js';
import { serializePublicLearningEntry } from '../serializers/learningSerializer.js';
import { serializeAdminComment, serializeAdminPost } from '../serializers/adminSerializer.js';
import { serializeNotification } from '../serializers/notificationSerializer.js';

// Import all 12 models to ensure zero schema errors and zero duplicate index warnings.
import '../models/User.js';
import '../models/PasswordResetToken.js';
import '../models/EmailVerificationOtp.js';
import { PASSWORD_POLICY } from '../constants/index.js';
import '../models/AdminAuditLog.js';
import '../models/LearningEntry.js';
import '../models/Post.js';
import '../models/Comment.js';
import '../models/Like.js';
import '../models/Follow.js';
import '../models/Group.js';
import '../models/GroupMembership.js';
import '../models/Notification.js';
import '../models/Report.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../../../');

const runTests = async () => {
  let passed = 0;
  const check = (name, fn) => {
    fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  };

  console.log('\n[1/5] Sanitization & Token Hashing');
  check('strips MongoDB $ operators, dotted keys, __proto__, and null bytes', () => {
    const req = {
      body: { email: 'a\0b@example.com', $ne: '', 'a.b': 1, ['__proto__']: { polluted: true }, ok: { $gt: 0, keep: 'yes' } },
      query: { $where: '1==1', page: '2' },
      params: { id: '123\0' },
    };
    sanitizeRequest(req, {}, () => {});
    assert.equal(req.body.email, 'ab@example.com');
    assert.equal(req.body.$ne, undefined);
    assert.equal(req.body['a.b'], undefined);
    assert.equal(req.body.ok.$gt, undefined);
    assert.equal(req.body.ok.keep, 'yes');
    assert.equal(req.query.$where, undefined);
    assert.equal(req.query.page, '2');
    assert.equal(req.params.id, '123');
  });

  check('SHA-256 token hashing is deterministic and never equals raw token', () => {
    const raw = 'test-raw-reset-token-value-123456';
    const h1 = hashToken(raw);
    const h2 = hashToken(raw);
    assert.equal(h1, h2);
    assert.notEqual(h1, raw);
    assert.equal(h1.length, 64);
  });

  check('password policy requires letters, numbers, allowed special characters, and valid length', () => {
    assert.equal(PASSWORD_POLICY.PATTERN.test('Learn123!'), true);
    assert.equal(PASSWORD_POLICY.PATTERN.test('12345678!'), false);
    assert.equal(PASSWORD_POLICY.PATTERN.test('Password!'), false);
    assert.equal(PASSWORD_POLICY.PATTERN.test('Learn123'), false);
    assert.equal(PASSWORD_POLICY.PATTERN.test('Learn 123!'), false);
  });

  console.log('\n[2/5] Learning Tracker Streak & Stats Engine');
  check('handles empty learning entries cleanly', () => {
    const stats = computeLearningStats([], new Date('2026-12-26T10:00:00Z'));
    assert.equal(stats.totalEntries, 0);
    assert.equal(stats.currentStreak, 0);
    assert.equal(stats.longestStreak, 0);
    assert.equal(stats.totalHours, 0);
  });

  check('keeps current streak alive if last entry was yesterday and deduplicates same-day entries', () => {
    const s = computeStreaks(['2026-12-23', '2026-12-24', '2026-12-24', '2026-12-25'], '2026-12-26');
    assert.deepEqual(s, { totalLearningDays: 3, currentStreak: 3, longestStreak: 3 });
  });

  check('resets current streak to 0 when last entry is older than yesterday', () => {
    const s = computeStreaks(['2026-12-01', '2026-12-02', '2026-12-03'], '2026-12-26');
    assert.deepEqual(s, { totalLearningDays: 3, currentStreak: 0, longestStreak: 3 });
  });

  console.log('\n[3/5] Anonymous Privacy & Public/Admin DTO Isolation');
  const realUser = {
    _id: '670000000000000000000001',
    fullName: 'Real Learner',
    email: 'real@lconnect.test',
    passwordHash: '$2a$12$secretHashValue',
    tokenVersion: 3,
    role: 'user',
    status: 'active',
    avatar: '/avatars/avatar-2.svg',
    createdAt: new Date(),
  };

  check('serializeSelfUser hides passwordHash and tokenVersion', () => {
    const dto = serializeSelfUser(realUser);
    assert.equal(dto.passwordHash, undefined);
    assert.equal(dto.tokenVersion, undefined);
    assert.equal(dto.email, 'real@lconnect.test');
  });

  check('serializePublicUser never leaks email or passwordHash', () => {
    const json = JSON.stringify(serializePublicUser(realUser));
    assert.ok(!json.includes('real@lconnect.test'));
    assert.ok(!json.includes('secretHashValue'));
  });

  check('serializePublicPost hides real author for anonymous posts (non-owner viewer)', () => {
    const dto = serializePublicPost(
      { _id: '670000000000000000000099', user: realUser, content: 'Anon tip', postType: 'question', isAnonymous: true, createdAt: new Date() },
      { viewerId: '670000000000000000000002' }
    );
    const json = JSON.stringify(dto);
    assert.deepEqual(dto.author, { name: 'Guest', avatar: '/avatars/anonymous.svg' });
    assert.equal(dto.isOwner, false);
    assert.ok(!json.includes('Real Learner'));
    assert.ok(!json.includes('real@lconnect.test'));
    assert.ok(!json.includes('670000000000000000000001'));
  });

  check('serializePublicPost exposes isOwner=true only as boolean to the true author', () => {
    const dto = serializePublicPost(
      { _id: '670000000000000000000099', user: realUser, content: 'Anon tip', postType: 'question', isAnonymous: true, createdAt: new Date() },
      { viewerId: '670000000000000000000001' }
    );
    assert.equal(dto.isOwner, true);
    assert.deepEqual(dto.author, { name: 'Guest', avatar: '/avatars/anonymous.svg' });
  });

  check('masked comment owners see "Guest #N (You)" data while others only see the guest label', () => {
    const base = { _id: '670000000000000000000201', post: '670000000000000000000099', user: realUser, content: 'Hi', isAnonymous: true, createdAt: new Date() };
    const owner = serializePublicComment(base, { viewerId: '670000000000000000000001', guestNumber: 2 });
    const other = serializePublicComment(base, { viewerId: '670000000000000000000002', guestNumber: 2 });
    assert.equal(owner.isOwner, true);
    assert.equal(owner.author.name, 'Guest #2');
    assert.equal(other.isOwner, false);
    assert.equal(other.author.name, 'Guest #2');
    assert.ok(!JSON.stringify(other).includes('Real Learner'));
  });

  check('visibility values normalise legacy public/private to the three-way choice', () => {
    assert.equal(normalizeVisibility('public'), 'everyone');
    assert.equal(normalizeVisibility('private'), 'trusted');
    assert.equal(normalizeVisibility('nobody'), 'nobody');
    assert.equal(normalizeVisibility(undefined), 'everyone');
    assert.equal(normalizeVisibility('not-a-mode'), 'everyone');
  });

  check('serializePublicComment hides real author for anonymous comments', () => {
    const dto = serializePublicComment(
      { _id: '670000000000000000000200', post: '670000000000000000000099', user: realUser, content: 'Anon reply', isAnonymous: true, createdAt: new Date() },
      { viewerId: '670000000000000000000002' }
    );
    const json = JSON.stringify(dto);
    assert.ok(!json.includes('Real Learner'));
    assert.ok(!json.includes('670000000000000000000001'));
  });

  check('serializePublicLearningEntry rejects private entries defensively', () => {
    assert.equal(serializePublicLearningEntry({ _id: '1', visibility: 'private', title: 'Secret' }), null);
    assert.equal(serializePublicLearningEntry({ _id: '2', visibility: 'public', title: 'Shared' }).title, 'Shared');
  });

  check('serializeNotification strictly masks anonymous actors', () => {
    const dto = serializeNotification({
      _id: '670000000000000000000300',
      type: 'comment',
      entityType: 'post',
      entityId: '670000000000000000000099',
      message: 'Someone commented on your post.',
      isAnonymousActor: true,
      actor: realUser,
      isRead: false,
      createdAt: new Date(),
    });
    const json = JSON.stringify(dto);
    assert.deepEqual(dto.actor, { name: 'Guest', avatar: '/avatars/anonymous.svg' });
    assert.ok(!json.includes('Real Learner'));
    assert.ok(!json.includes('670000000000000000000001'));
  });

  check('admin serializers keep anonymous authors masked until revealAuthor=true', () => {
    const maskedPost = serializeAdminPost({ _id: '1', user: realUser, content: 'x', isAnonymous: true }, { revealAuthor: false });
    const revealedPost = serializeAdminPost({ _id: '1', user: realUser, content: 'x', isAnonymous: true }, { revealAuthor: true });
    assert.equal(maskedPost.author.isRevealed, false);
    assert.equal(maskedPost.author.email, undefined);
    assert.equal(revealedPost.author.isRevealed, true);
    assert.equal(revealedPost.author.email, 'real@lconnect.test');

    const maskedComment = serializeAdminComment({ _id: '2', user: realUser, post: '1', content: 'y', isAnonymous: true }, { revealAuthor: false });
    const revealedComment = serializeAdminComment({ _id: '2', user: realUser, post: '1', content: 'y', isAnonymous: true }, { revealAuthor: true });
    assert.equal(maskedComment.author.isRevealed, false);
    assert.equal(revealedComment.author.email, 'real@lconnect.test');
  });

  console.log('\n[4/5] No-Media-Upload Scope Verification');
  check('no upload packages (multer, cloudinary, imagekit) exist in server or client package.json', () => {
    const serverPkg = fs.readFileSync(path.join(rootDir, 'server/package.json'), 'utf8').toLowerCase();
    const clientPkg = fs.readFileSync(path.join(rootDir, 'client/package.json'), 'utf8').toLowerCase();
    for (const forbidden of ['multer', 'cloudinary', 'imagekit', 'sharp', 'busboy']) {
      assert.ok(!serverPkg.includes(forbidden), `Forbidden dependency in server: ${forbidden}`);
      assert.ok(!clientPkg.includes(forbidden), `Forbidden dependency in client: ${forbidden}`);
    }
  });

  console.log('\n[5/5] Express HTTP Guards, CSRF, Validation & Immutable Audit Logs');
  const srv = app.listen(0);
  await new Promise((resolve) => srv.once('listening', resolve));
  const base = `http://127.0.0.1:${srv.address().port}`;

  try {
    const health = await fetch(`${base}/api/health`);
    assert.equal(health.status, 200);
    passed += 1;
    console.log('  PASS  GET /api/health -> 200');

    const missing = await fetch(`${base}/api/non-existent-route`);
    assert.equal(missing.status, 404);
    passed += 1;
    console.log('  PASS  GET /api/non-existent-route -> 404');

    const protectedChecks = [
      ['GET', '/api/auth/me'],
      ['GET', '/api/learning'],
      ['GET', '/api/learning/stats'],
      ['GET', '/api/learning/calendar'],
      ['GET', '/api/posts'],
      ['POST', '/api/posts'],
      ['PUT', '/api/comments/670000000000000000000200'],
      ['GET', '/api/users'],
      ['POST', '/api/users/670000000000000000000001/follow'],
      ['GET', '/api/posts/670000000000000000000099/reactions'],
      ['GET', '/api/groups'],
      ['GET', '/api/groups/670000000000000000000500/members'],
      ['PUT', '/api/groups/670000000000000000000500/members/670000000000000000000001/role'],
      ['DELETE', '/api/groups/670000000000000000000500'],
      ['GET', '/api/notifications'],
      ['GET', '/api/admin/dashboard'],
      ['GET', '/api/admin/users'],
      ['GET', '/api/admin/anonymous-posts'],
      ['POST', '/api/admin/anonymous-posts/670000000000000000000099/reveal-author'],
      ['POST', '/api/admin/anonymous-comments/670000000000000000000200/reveal-author'],
      ['PUT', '/api/admin/users/670000000000000000000001/status'],
      ['GET', '/api/admin/audit-logs'],
    ];

    for (const [method, urlPath] of protectedChecks) {
      const res = await fetch(`${base}${urlPath}`, { method });
      assert.equal(res.status, 401, `Expected 401 for ${method} ${urlPath}, got ${res.status}`);
    }
    passed += 1;
    console.log(`  PASS  All ${protectedChecks.length} protected/admin endpoints return 401 unauthenticated`);

    const csrfRes = await fetch(`${base}/api/auth/logout`, { method: 'POST' });
    assert.equal(csrfRes.status, 403);
    passed += 1;
    console.log('  PASS  POST /api/auth/logout without CSRF token -> 403');

    const badSignup = await fetch(`${base}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'X', email: 'bad', password: '123', confirmPassword: '456', acceptedTerms: false }),
    });
    assert.equal(badSignup.status, 400);
    passed += 1;
    console.log('  PASS  POST /api/auth/signup invalid payload -> 400');

    const delAudit = await fetch(`${base}/api/admin/audit-logs/670000000000000000000001`, { method: 'DELETE' });
    assert.equal(delAudit.status, 401); // Blocked by auth/RBAC first; verify no delete handler exists in router below.
    const adminRoutesSrc = fs.readFileSync(path.join(rootDir, 'server/src/routes/adminRoutes.js'), 'utf8');
    assert.ok(!adminRoutesSrc.includes("delete('/audit-logs") && !adminRoutesSrc.includes("put('/audit-logs"));
    passed += 1;
    console.log('  PASS  No PUT/DELETE endpoints exist for audit logs (append-only)');
  } finally {
    srv.close();
  }

  console.log(`\nALL ${passed} SECURITY, PRIVACY & LOGIC CHECKS PASSED.\n`);
};

runTests().catch((error) => {
  console.error('\nSECURITY CHECK FAILED:', error);
  process.exit(1);
});
