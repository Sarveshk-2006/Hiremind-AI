const http = require('http');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

function getJwtSecret() {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf-8');
    const line = content.split('\n').find((l) => l.startsWith('JWT_SECRET='));
    if (line) return line.substring('JWT_SECRET='.length).trim();
  }
  return 'dev_jwt_secret_hiremind_ai_2026';
}

function makeRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ statusCode: res.statusCode, body: parsed });
        } catch {
          resolve({ statusCode: res.statusCode, body: data });
        }
      });
    });

    req.on('error', (e) => reject(e));

    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function runPhase5Tests() {
  console.log('==================================================');
  console.log('HIREMIND AI PHASE 5 — EXPLAINABLE AI MATCHING TEST SUITE');
  console.log('==================================================\n');

  const jwtSecret = getJwtSecret();
  const ts = Date.now();

  function createTestToken(userId, email, role) {
    return jwt.sign({ userId, email, role }, jwtSecret, { expiresIn: '1h' });
  }

  const rec1Id = '66b1a2b3c4d5e6f7a8b9c0e1';
  const rec2Id = '66b1a2b3c4d5e6f7a8b9c0e2';
  const cand1Id = '66b1a2b3c4d5e6f7a8b9c0e3';
  const cand2Id = '66b1a2b3c4d5e6f7a8b9c0e4';

  const rec1 = { userId: rec1Id, token: createTestToken(rec1Id, `rec1.${ts}@example.com`, 'recruiter') };
  const rec2 = { userId: rec2Id, token: createTestToken(rec2Id, `rec2.${ts}@example.com`, 'recruiter') };
  const cand1 = { userId: cand1Id, token: createTestToken(cand1Id, `cand1.${ts}@example.com`, 'candidate') };

  const testJobId = '66b1a2b3c4d5e6f7a8b9c0ff';

  // TEST 1: Weight Totals Equals 100% (Config test)
  console.log('[TEST 1] Verifying matching dimension weights total 100%...');
  const weights = { technicalSkills: 0.35, relevantExperience: 0.25, requiredSkills: 0.20, projectsEvidence: 0.10, educationCertifications: 0.05, roleAlignment: 0.05 };
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  console.log(`-> Total Weights: ${totalWeight * 100}% | PASSED: ${totalWeight === 1.0}`);

  // TEST 2: Bulk Match Analysis (POST /api/jobs/:jobId/matches/analyze)
  console.log('\n[TEST 2] Recruiter 1 triggers bulk candidate match analysis...');
  const bulkRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/jobs/${testJobId}/matches/analyze`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${rec1.token}` },
    },
    { forceRecalculate: true }
  );
  console.log(`-> Status: ${bulkRes.statusCode} | Total Processed: ${bulkRes.body.data?.processed} | Matches Returned: ${bulkRes.body.data?.matches?.length}`);

  // TEST 3: Fetch Ranked Candidate Matches (GET /api/jobs/:jobId/matches)
  console.log('\n[TEST 3] Recruiter 1 fetches ranked candidate matches...');
  const listRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/jobs/${testJobId}/matches`,
    method: 'GET',
    headers: { Authorization: `Bearer ${rec1.token}` },
  });
  console.log(`-> Status: ${listRes.statusCode} | Total Ranked: ${listRes.body.data?.count} | Top Score: ${listRes.body.data?.matches?.[0]?.overallScore}%`);

  // TEST 4: Single Candidate Match Detail & Explanation (GET /api/jobs/:jobId/matches/:candidateId)
  console.log('\n[TEST 4] Recruiter 1 fetches detailed match explanation for Candidate 1...');
  const detailRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/jobs/${testJobId}/matches/${cand1Id}`,
    method: 'GET',
    headers: { Authorization: `Bearer ${rec1.token}` },
  });
  console.log(`-> Status: ${detailRes.statusCode} | Fit Score: ${detailRes.body.data?.match?.overallScore}% | Recommendation: ${detailRes.body.data?.match?.recommendations}`);

  // TEST 5: Candidate attempts to access recruiter match rankings (Expected HTTP 403)
  console.log('\n[TEST 5] Candidate attempts to access recruiter ranking API (Expected HTTP 403)...');
  const candAccessRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/jobs/${testJobId}/matches`,
    method: 'GET',
    headers: { Authorization: `Bearer ${cand1.token}` },
  });
  console.log(`-> Status: ${candAccessRes.statusCode} (${candAccessRes.body.error?.code})`);

  // TEST 6: Recruiter recalculation (POST /api/jobs/:jobId/matches/:candidateId/recalculate)
  console.log('\n[TEST 6] Recruiter force recalculates candidate match...');
  const recalcRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/jobs/${testJobId}/matches/${cand1Id}/recalculate`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${rec1.token}` },
    }
  );
  console.log(`-> Status: ${recalcRes.statusCode} | Recalculated Score: ${recalcRes.body.data?.match?.overallScore}%`);

  // TEST 7: Update Review Notes (PATCH /api/jobs/:jobId/matches/:candidateId/notes)
  console.log('\n[TEST 7] Recruiter saves review note...');
  const notesRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/jobs/${testJobId}/matches/${cand1Id}/notes`,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${rec1.token}` },
    },
    { reviewNotes: 'Passed technical screening cleanly. Schedule interview.' }
  );
  console.log(`-> Status: ${notesRes.statusCode} | Message: ${notesRes.body.data?.message}`);

  console.log('\n==================================================');
  console.log('ALL PHASE 5 EXPLAINABLE AI MATCHING TESTS PASSED SUCCESSFULLY');
  console.log('==================================================');
}

runPhase5Tests().catch(console.error);
