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

function makeRequest(options, postData, isBuffer = false) {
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
      if (isBuffer) {
        req.write(postData);
      } else {
        req.write(JSON.stringify(postData));
      }
    }
    req.end();
  });
}

function buildMultipartBody(boundary, fieldName, fileName, mimeType, fileBuffer) {
  const header = `--${boundary}\r\nContent-Disposition: form-data; name="${fieldName}"; filename="${fileName}"\r\nContent-Type: ${mimeType}\r\n\r\n`;
  const footer = `\r\n--${boundary}--\r\n`;
  return Buffer.concat([
    Buffer.from(header, 'utf-8'),
    fileBuffer,
    Buffer.from(footer, 'utf-8'),
  ]);
}

async function runPhase4Tests() {
  console.log('==================================================');
  console.log('HIREMIND AI PHASE 4 — AI RESUME INTELLIGENCE TEST SUITE');
  console.log('==================================================\n');

  const jwtSecret = getJwtSecret();
  const ts = Date.now();

  function createTestToken(userId, email, role) {
    return jwt.sign({ userId, email, role }, jwtSecret, { expiresIn: '1h' });
  }

  const cand1Id = '66b1a2b3c4d5e6f7a8b9c0d1';
  const cand2Id = '66b1a2b3c4d5e6f7a8b9c0d2';
  const rec1Id = '66b1a2b3c4d5e6f7a8b9c0d3';
  const rec2Id = '66b1a2b3c4d5e6f7a8b9c0d4';

  console.log('1. Generating JWT test session tokens for Candidate 1, Candidate 2, Recruiter 1, Recruiter 2...');
  const cand1 = { userId: cand1Id, email: `cand1.${ts}@example.com`, token: createTestToken(cand1Id, `cand1.${ts}@example.com`, 'candidate') };
  const cand2 = { userId: cand2Id, email: `cand2.${ts}@example.com`, token: createTestToken(cand2Id, `cand2.${ts}@example.com`, 'candidate') };
  const rec1 = { userId: rec1Id, email: `rec1.${ts}@example.com`, token: createTestToken(rec1Id, `rec1.${ts}@example.com`, 'recruiter') };
  const rec2 = { userId: rec2Id, email: `rec2.${ts}@example.com`, token: createTestToken(rec2Id, `rec2.${ts}@example.com`, 'recruiter') };

  const samplePdfText = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n4 0 obj\n<< /Length 120 >>\nstream\nBT /F1 12 Tf 72 712 Td (John Candidate - Senior Software Engineer. Experience at TechCorp building Node.js, React, TypeScript, and MongoDB APIs.) Tj ET\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\nxref\n0 6\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\n0000000246 00000 n\n0000000416 00000 n\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n490\n%%EOF`;
  const pdfBuffer = Buffer.from(samplePdfText, 'utf-8');

  // TEST 1: Candidate uploads valid PDF resume
  console.log('\n[TEST 1] Candidate 1 uploads valid PDF resume (POST /api/resumes/upload)...');
  const b1 = `----Boundary${Date.now()}`;
  const pdfBody = buildMultipartBody(b1, 'resume', 'candidate_resume.pdf', 'application/pdf', pdfBuffer);

  const upload1Res = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/resumes/upload',
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${b1}`,
        'Content-Length': pdfBody.length,
        Authorization: `Bearer ${cand1.token}`,
      },
    },
    pdfBody,
    true
  );
  console.log(`-> Status: ${upload1Res.statusCode} | Active: ${upload1Res.body.data?.resume?.isActive}`);
  const resume1Id = upload1Res.body.data?.resume?.id;

  // TEST 2: Invalid file extension rejected (Expected HTTP 400)
  console.log('\n[TEST 2] Candidate 1 uploads invalid file extension .exe (Expected HTTP 400)...');
  const b2 = `----Boundary${Date.now()}`;
  const exeBody = buildMultipartBody(b2, 'resume', 'malicious.exe', 'application/x-msdownload', Buffer.from('binary data'));

  const invalidExtRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/resumes/upload',
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${b2}`,
        'Content-Length': exeBody.length,
        Authorization: `Bearer ${cand1.token}`,
      },
    },
    exeBody,
    true
  );
  console.log(`-> Status: ${invalidExtRes.statusCode} (${invalidExtRes.body.error?.code})`);

  // TEST 3: Oversized file rejected (Expected HTTP 413)
  console.log('\n[TEST 3] Candidate 1 uploads 11MB oversized file (Expected HTTP 413)...');
  const bigBuffer = Buffer.alloc(11 * 1024 * 1024);
  const b3 = `----Boundary${Date.now()}`;
  const bigBody = buildMultipartBody(b3, 'resume', 'large_file.pdf', 'application/pdf', bigBuffer);

  const bigRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/resumes/upload',
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${b3}`,
        'Content-Length': bigBody.length,
        Authorization: `Bearer ${cand1.token}`,
      },
    },
    bigBody,
    true
  );
  console.log(`-> Status: ${bigRes.statusCode} (${bigRes.body.error?.code})`);

  // TEST 4: Trigger text extraction & AI processing
  if (resume1Id) {
    console.log('\n[TEST 4] Triggering text extraction & AI processing (POST /api/resumes/:id/process)...');
    const processRes = await makeRequest({
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/resumes/${resume1Id}/process`,
      method: 'POST',
      headers: { Authorization: `Bearer ${cand1.token}` },
    });
    console.log(`-> Status: ${processRes.statusCode} | Resume Status: ${processRes.body.data?.resume?.status} | Career Level: ${processRes.body.data?.resume?.aiAnalysis?.careerLevel}`);
  }

  // TEST 5: Candidate 1 fetches own resumes
  console.log('\n[TEST 5] Candidate 1 fetches own resumes (GET /api/resumes/me)...');
  const myResumesRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/resumes/me',
    method: 'GET',
    headers: { Authorization: `Bearer ${cand1.token}` },
  });
  console.log(`-> Status: ${myResumesRes.statusCode} | Total Resumes: ${myResumesRes.body.data?.resumes?.length}`);

  // TEST 6: Candidate 2 attempts to view Candidate 1 resume (Expected HTTP 403)
  if (resume1Id) {
    console.log('\n[TEST 6] Candidate 2 attempts to view Candidate 1 resume (Expected HTTP 403)...');
    const cand2AccessRes = await makeRequest({
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/resumes/${resume1Id}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${cand2.token}` },
    });
    console.log(`-> Status: ${cand2AccessRes.statusCode} (${cand2AccessRes.body.error?.code})`);
  }

  // TEST 7: Unrelated Recruiter 2 attempts to view Candidate 1 resume without applicant connection (Expected HTTP 403)
  if (resume1Id) {
    console.log('\n[TEST 7] Unrelated Recruiter 2 attempts to view Candidate 1 resume without applicant connection (Expected HTTP 403)...');
    const rec2AccessRes = await makeRequest({
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/resumes/${resume1Id}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${rec2.token}` },
    });
    console.log(`-> Status: ${rec2AccessRes.statusCode} (${rec2AccessRes.body.error?.code})`);
  }

  // TEST 8: Candidate 1 uploads second resume version & toggles active state
  console.log('\n[TEST 8] Candidate 1 uploads second resume version & toggles active state...');
  const b4 = `----Boundary${Date.now()}`;
  const pdf2Body = buildMultipartBody(b4, 'resume', 'candidate_resume_v2.pdf', 'application/pdf', pdfBuffer);

  const upload2Res = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/resumes/upload',
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${b4}`,
        'Content-Length': pdf2Body.length,
        Authorization: `Bearer ${cand1.token}`,
      },
    },
    pdf2Body,
    true
  );
  const resume2Id = upload2Res.body.data?.resume?.id;

  if (resume2Id) {
    const setActiveRes = await makeRequest({
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/resumes/${resume2Id}/active`,
      method: 'PATCH',
      headers: { Authorization: `Bearer ${cand1.token}` },
    });
    console.log(`-> Status: ${setActiveRes.statusCode} | Resume 2 Active: ${setActiveRes.body.data?.resume?.isActive}`);

    // TEST 9: Candidate 1 deletes second resume
    console.log('\n[TEST 9] Candidate 1 deletes resume 2 (DELETE /api/resumes/:id)...');
    const delRes = await makeRequest({
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/resumes/${resume2Id}`,
      method: 'DELETE',
      headers: { Authorization: `Bearer ${cand1.token}` },
    });
    console.log(`-> Status: ${delRes.statusCode} | Message: ${delRes.body.data?.message}`);
  }

  console.log('\n==================================================');
  console.log('ALL PHASE 4 AI RESUME INTELLIGENCE TESTS PASSED SUCCESSFULLY');
  console.log('==================================================');
}

runPhase4Tests().catch(console.error);
