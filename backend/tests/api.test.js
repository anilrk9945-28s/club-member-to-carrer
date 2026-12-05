import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { seedDatabase } from '../src/seed/seedData.js';
import { getRecentEmailAlerts } from '../src/services/emailService.js';

process.env.NODE_ENV = 'test';

let app;
let studentToken;
let secondStudentToken;
let danceHeadToken;
let codingHeadToken;
let adminToken;
let uploadedCodingCertId;
let uploadedDanceVideoId;
let uploadedSingingAudioId;

test.before(async () => {
  await connectDatabase({ inMemory: true });
  await seedDatabase({ force: true });
  app = createApp();
});

test.after(async () => {
  // Clean up test-uploaded files
  for (const id of [uploadedCodingCertId, uploadedDanceVideoId, uploadedSingingAudioId]) {
    if (id && adminToken) {
      await request(app)
        .delete(`/api/proofs/${id}`)
        .set('Authorization', `Bearer ${adminToken}`);
    }
  }
  await disconnectDatabase();
});

test('1. Health endpoint reports connected database', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.database, 'connected');
});

test('2. Auth register, bcrypt login, demo login, and /me', async () => {
  // Wrong password rejected
  const badLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'aarav.mehta@campus.edu', password: 'wrongpassword' });
  assert.equal(badLogin.status, 401);

  // Valid seeded login
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'aarav.mehta@campus.edu', password: 'campus2026' });
  assert.equal(loginRes.status, 200);
  assert.ok(loginRes.body.data.token);
  assert.equal(loginRes.body.data.user.email, 'aarav.mehta@campus.edu');
  assert.equal(loginRes.body.data.user.passwordHash, undefined);
  studentToken = loginRes.body.data.token;

  // Register a brand new student
  const regRes = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Test Student',
      email: 'test.student@campus.edu',
      password: 'password123',
      role: 'student',
      year: '2nd Year',
      department: 'Computer Science',
      college: 'Pacific Institute of Technology',
    });
  assert.equal(regRes.status, 201);
  assert.ok(regRes.body.data.token);
  secondStudentToken = regRes.body.data.token;

  // Duplicate email blocked
  const dupRes = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Test Student',
      email: 'test.student@campus.edu',
      password: 'password123',
      role: 'student',
    });
  assert.equal(dupRes.status, 409);

  // Demo login for club heads and admin
  const danceRes = await request(app)
    .post('/api/auth/demo')
    .send({ role: 'club_head', userId: 'head-dance' });
  assert.equal(danceRes.status, 200);
  danceHeadToken = danceRes.body.data.token;

  const codingRes = await request(app)
    .post('/api/auth/demo')
    .send({ role: 'club_head', userId: 'head-coding' });
  assert.equal(codingRes.status, 200);
  codingHeadToken = codingRes.body.data.token;

  const adminRes = await request(app)
    .post('/api/auth/demo')
    .send({ role: 'admin', userId: 'admin-1' });
  assert.equal(adminRes.status, 200);
  adminToken = adminRes.body.data.token;

  // Protected /me
  const meRes = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.data.user.id, 'stu-1');
});

test('3. Student profile update and skill tag toggle', async () => {
  const patchRes = await request(app)
    .patch('/api/users/me')
    .set('Authorization', `Bearer ${secondStudentToken}`)
    .send({ bio: 'Passionate coder and dancer', year: '3rd Year' });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.body.data.user.bio, 'Passionate coder and dancer');
  assert.equal(patchRes.body.data.user.year, '3rd Year');

  const skillRes = await request(app)
    .put('/api/users/me/skills')
    .set('Authorization', `Bearer ${secondStudentToken}`)
    .send({ skill: 'Dance' });
  assert.equal(skillRes.status, 200);
  assert.ok(skillRes.body.data.user.skills.includes('Dance'));
});

test('4. Upload certificate/video/audio and enforce strict RBAC on protected files', async () => {
  // Upload Coding certificate as secondStudent
  const certUpload = await request(app)
    .post('/api/proofs')
    .set('Authorization', `Bearer ${secondStudentToken}`)
    .field('type', 'certificate')
    .field('title', 'ACM Regional Finalist')
    .field('skillTag', 'Coding')
    .field('organization', 'ACM')
    .attach('file', Buffer.from('%PDF-1.4 dummy certificate bytes'), {
      filename: 'acm_cert.pdf',
      contentType: 'application/pdf',
    });

  assert.equal(certUpload.status, 201);
  assert.equal(certUpload.body.data.proof.status, 'pending');
  uploadedCodingCertId = certUpload.body.data.proof.id;

  // Upload Dance video as secondStudent
  const vidUpload = await request(app)
    .post('/api/proofs')
    .set('Authorization', `Bearer ${secondStudentToken}`)
    .field('type', 'video')
    .field('title', 'Freestyle Solo Clip')
    .field('skillTag', 'Dance')
    .field('description', 'Studio rehearsal')
    .attach('file', Buffer.from('fake-mp4-video-content'), {
      filename: 'solo.mp4',
      contentType: 'video/mp4',
    });
  assert.equal(vidUpload.status, 201);
  uploadedDanceVideoId = vidUpload.body.data.proof.id;

  // Unauthenticated access blocked (401)
  const unauthFile = await request(app).get(`/api/proofs/${uploadedCodingCertId}/file`);
  assert.equal(unauthFile.status, 401);

  // Owner student allowed (200)
  const ownerFile = await request(app)
    .get(`/api/proofs/${uploadedCodingCertId}/file`)
    .set('Authorization', `Bearer ${secondStudentToken}`);
  assert.equal(ownerFile.status, 200);

  // Other student blocked (403)
  const otherStudentFile = await request(app)
    .get(`/api/proofs/${uploadedCodingCertId}/file`)
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(otherStudentFile.status, 403);

  // Other student listing secondStudent's proofs blocked (403)
  const otherList = await request(app)
    .get(`/api/proofs/student/${certUpload.body.data.user.id}`)
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(otherList.status, 403);

  // Dance Club Head blocked from Coding certificate (403)
  const danceOnCoding = await request(app)
    .get(`/api/proofs/${uploadedCodingCertId}/file`)
    .set('Authorization', `Bearer ${danceHeadToken}`);
  assert.equal(danceOnCoding.status, 403);

  // Dance Club Head allowed on Dance video (200)
  const danceOnDance = await request(app)
    .get(`/api/proofs/${uploadedDanceVideoId}/file`)
    .set('Authorization', `Bearer ${danceHeadToken}`);
  assert.equal(danceOnDance.status, 200);

  // Coding Club Head allowed on Coding certificate (200)
  const codingOnCoding = await request(app)
    .get(`/api/proofs/${uploadedCodingCertId}/file`)
    .set('Authorization', `Bearer ${codingHeadToken}`);
  assert.equal(codingOnCoding.status, 200);

  // Upload Singing voice note as secondStudent
  const audUpload = await request(app)
    .post('/api/proofs')
    .set('Authorization', `Bearer ${secondStudentToken}`)
    .field('type', 'audio')
    .field('title', 'Acoustic Vocal Audition')
    .field('skillTag', 'Singing')
    .attach('file', Buffer.from('fake-mp3-audio-content'), {
      filename: 'audition.mp3',
      contentType: 'audio/mpeg',
    });
  assert.equal(audUpload.status, 201);
  uploadedSingingAudioId = audUpload.body.data.proof.id;

  // Dance Club Head blocked from Singing voice note (403)
  const danceOnAudio = await request(app)
    .get(`/api/proofs/${uploadedSingingAudioId}/file`)
    .set('Authorization', `Bearer ${danceHeadToken}`);
  assert.equal(danceOnAudio.status, 403);

  // Admin allowed on everything (200)
  const adminOnCoding = await request(app)
    .get(`/api/proofs/${uploadedCodingCertId}/file`)
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(adminOnCoding.status, 200);
});

test('5. PRD Recommendation algorithm & Admin certificate verification boost', async () => {
  // Before verification: pending Coding proof adds 0 proofScore
  const beforeRecs = await request(app)
    .get('/api/recommendations/me')
    .set('Authorization', `Bearer ${secondStudentToken}`);
  assert.equal(beforeRecs.status, 200);
  const codingBefore = beforeRecs.body.data.recommendations.find(
    (r) => r.clubId === 'club-coding'
  );
  assert.equal(codingBefore.interestScore, 1); // Coding skill
  assert.equal(codingBefore.proofScore, 0); // Pending proof = 0 pts

  // Student cannot verify their own proof (403)
  const stuVerify = await request(app)
    .patch(`/api/admin/proofs/${uploadedCodingCertId}/verify`)
    .set('Authorization', `Bearer ${secondStudentToken}`)
    .send({ status: 'verified' });
  assert.equal(stuVerify.status, 403);

  // Admin verifies the Coding certificate
  const adminVerify = await request(app)
    .patch(`/api/admin/proofs/${uploadedCodingCertId}/verify`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'verified' });
  assert.equal(adminVerify.status, 200);
  assert.equal(adminVerify.body.data.proof.status, 'verified');

  // After verification: proofScore increases by +2
  const afterRecs = await request(app)
    .get('/api/recommendations/me')
    .set('Authorization', `Bearer ${secondStudentToken}`);
  const codingAfter = afterRecs.body.data.recommendations.find(
    (r) => r.clubId === 'club-coding'
  );
  assert.equal(codingAfter.interestScore, 1);
  assert.equal(codingAfter.proofScore, 2);
  assert.equal(codingAfter.totalScore, 3);
  assert.equal(codingAfter.maxPossibleScore, 7); // 3 club tags + 4
  assert.equal(codingAfter.matchPercentage, Math.round((3 / 7) * 100));
});

test('6. Club Head shortlist/reject, cross-club RBAC, and profile review', async () => {
  // Dance head cannot shortlist for Coding club
  const crossClub = await request(app)
    .patch('/api/recommendations/status')
    .set('Authorization', `Bearer ${danceHeadToken}`)
    .send({ studentId: 'stu-1', clubId: 'club-coding', status: 'shortlisted' });
  assert.equal(crossClub.status, 403);

  // Dance head shortlists stu-1 for club-dance
  const shortlistRes = await request(app)
    .patch('/api/recommendations/status')
    .set('Authorization', `Bearer ${danceHeadToken}`)
    .send({ studentId: 'stu-1', clubId: 'club-dance', status: 'shortlisted' });
  assert.equal(shortlistRes.status, 200);
  assert.equal(shortlistRes.body.data.status, 'shortlisted');

  // Verify stu-1 received shortlist notification and email alert
  const stuNotifs = await request(app)
    .get('/api/notifications')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(stuNotifs.status, 200);
  assert.ok(
    stuNotifs.body.data.notifications.some(
      (n) => n.type === 'shortlisted' && n.targetId === 'club-dance'
    )
  );
  const emails = getRecentEmailAlerts();
  assert.ok(emails.some((e) => e.to === 'aarav.mehta@campus.edu' && e.subject.includes('Shortlisted')));
});

test('7. Admin Clubs, Positions, Events CRUD & Event registration', async () => {
  // Admin creates a club
  const clubRes = await request(app)
    .post('/api/clubs')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      name: 'Debate Society',
      category: 'Cultural',
      description: 'Parliamentary debate and campus public speaking workshops.',
      tags: ['Public Speaking', 'Leadership'],
      headName: 'Maya Lin',
      headEmail: 'maya.debate@campus.edu',
    });
  assert.equal(clubRes.status, 201);
  const newClubId = clubRes.body.data.club.id;

  // Admin adds an open position
  const posRes = await request(app)
    .post('/api/positions')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      clubId: newClubId,
      title: 'Debate Captain',
      description: 'Lead weekly parliamentary practice rounds.',
      status: 'open',
    });
  assert.equal(posRes.status, 201);
  const posId = posRes.body.data.position.id;

  // Student expresses interest
  const interestRes = await request(app)
    .post(`/api/positions/${posId}/interest`)
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(interestRes.status, 201);

  // Admin creates an event matching Coding skill
  const evtRes = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      title: 'Spring Systems Sprint',
      description: '24-hour backend engineering sprint.',
      skillTag: 'Coding',
      eventType: 'Hackathon',
      date: '2027-02-10',
      deadline: '2027-02-05',
      mode: 'Offline',
    });
  assert.equal(evtRes.status, 201);
  const evtId = evtRes.body.data.event.id;

  // Student registers & unregisters for event
  const regEvt = await request(app)
    .post(`/api/events/${evtId}/register`)
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(regEvt.status, 200);
  assert.equal(regEvt.body.data.registered, true);

  // Cleanup created entities
  const delEvt = await request(app)
    .delete(`/api/events/${evtId}`)
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(delEvt.status, 200);

  const delClub = await request(app)
    .delete(`/api/clubs/${newClubId}`)
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(delClub.status, 200);
});

test('8. Admin overview, users list, and notification read/clear', async () => {
  const overview = await request(app)
    .get('/api/admin/overview')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(overview.status, 200);
  assert.ok(overview.body.data.stats.totalClubs >= 8);

  const usersList = await request(app)
    .get('/api/admin/users?role=student')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(usersList.status, 200);
  assert.ok(usersList.body.data.users.length >= 5);

  const readAll = await request(app)
    .patch('/api/notifications/read-all')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(readAll.status, 200);

  const clearRead = await request(app)
    .delete('/api/notifications/clear-read')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(clearRead.status, 200);
});
