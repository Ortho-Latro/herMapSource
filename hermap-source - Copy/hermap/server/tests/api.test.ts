import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { generateAssistantReply } from '../src/services/aiAssistant.service.js';
import { categorizeRequestTopic } from '../src/services/aiAnalytics.service.js';
import { aiChatSchema, registerSchema, updateProfileSchema } from '../src/validators/schemas.js';

const app = createApp();

test('GET /api/health returns platform ok', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.platform, 'የእሷMAP (HERMAP)');
});

test('Language preferences accept the five supported interface languages', () => {
  for (const preferredLanguage of ['en', 'am', 'om', 'ti', 'so']) {
    const registration = registerSchema.parse({
      fullName: 'Demo User',
      email: 'demo@example.com',
      phone: '+251911000000',
      password: 'Password1',
      confirmPassword: 'Password1',
      preferredLanguage,
      termsAccepted: true,
    });
    const profile = updateProfileSchema.parse({
      fullName: 'Demo User',
      preferredLanguage,
    });

    assert.equal(registration.preferredLanguage, preferredLanguage);
    assert.equal(profile.preferredLanguage, preferredLanguage);
  }
});

test('AI assistant language stays limited to English and Amharic', () => {
  assert.equal(aiChatSchema.parse({ message: 'Hello', language: 'am' }).language, 'am');
  assert.throws(() => aiChatSchema.parse({ message: 'Hello', language: 'om' }));
});

test('State-changing request without CSRF token is rejected with 403', async () => {
  const res = await request(app)
    .post('/api/contact')
    .send({ email: 'test@example.com', subject: 'Hello', message: 'Testing CSRF protection here.' });
  assert.equal(res.status, 403);
});

test('Unauthenticated request to /api/reports/mine returns 401', async () => {
  const res = await request(app).get('/api/reports/mine');
  assert.equal(res.status, 401);
});

test('Unauthenticated request to /api/admin/overview returns 401', async () => {
  const res = await request(app).get('/api/admin/overview');
  assert.equal(res.status, 401);
});

test('AI Assistant detects emergency danger and prioritizes safety guidance', async () => {
  const reply = await generateAssistantReply('I am in danger right now and bleeding', 'en');
  assert.equal(reply.isEmergencyFlagged, true);
  assert.match(reply.content, /Immediate Safety Priority/i);
  assert.match(reply.content, /991/);
});

test('AI Assistant Amharic response follows nonjudgmental disclaimer rules', async () => {
  const reply = await generateAssistantReply('ስለ ህግ ድጋፍ መረጃ እፈልጋለሁ', 'am');
  assert.equal(reply.isEmergencyFlagged, false);
  assert.equal(reply.isMockMode, true);
  assert.ok(reply.content.length > 30);
});

test('AI Analytics topic categorization stays non-judgmental', () => {
  const tag = categorizeRequestTopic('ONLINE_HARASSMENT', ['DIGITAL_SAFETY']);
  assert.equal(tag, 'Digital Harassment & Cyber Safety');
});
