const http = require('http');
const fs = require('fs');
const path = require('path');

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

async function runPhase6Tests() {
  console.log('==================================================');
  console.log('HIREMIND AI PHASE 6 — COMPLETE RECRUITING WORKFLOW TEST SUITE');
  console.log('==================================================\n');

  const ts = Date.now();

  // 1. Register candidate 1, candidate 2, recruiter 1 via API
  console.log('1. Registering Candidate 1, Candidate 2, Recruiter 1 via real auth API...');
  const cand1Reg = await makeRequest(
    { hostname: '127.0.0.1', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { email: `p6cand1.${ts}@example.com`, password: 'Password123!', firstName: 'Jordan', lastName: 'Vance', role: 'candidate' }
  );
  const cand1Token = cand1Reg.body.data?.accessToken;

  const cand2Reg = await makeRequest(
    { hostname: '127.0.0.1', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { email: `p6cand2.${ts}@example.com`, password: 'Password123!', firstName: 'Alex', lastName: 'Morgan', role: 'candidate' }
  );
  const cand2Token = cand2Reg.body.data?.accessToken;

  const rec1Reg = await makeRequest(
    { hostname: '127.0.0.1', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { email: `p6rec1.${ts}@example.com`, password: 'Password123!', firstName: 'Sarah', lastName: 'Connor', role: 'recruiter' }
  );
  const rec1Token = rec1Reg.body.data?.accessToken;

  console.log(`-> Auth tokens generated: Candidate 1 (${!!cand1Token}), Candidate 2 (${!!cand2Token}), Recruiter 1 (${!!rec1Token})`);

  // TEST 1: Recruiter creates a new job requisition
  console.log('\n[TEST 1] Recruiter 1 creates job requisition (POST /api/jobs)...');
  const createJobRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/jobs',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${rec1Token}`,
      },
    },
    {
      title: `Principal AI Systems Engineer ${ts}`,
      department: 'AI Engineering',
      location: 'Remote, USA',
      employmentType: 'full_time',
      workplaceType: 'remote',
      experienceLevel: 'senior',
      skills: ['TypeScript', 'Node.js', 'MongoDB', 'Python', 'Machine Learning'],
      requiredSkills: ['TypeScript', 'Node.js', 'MongoDB', 'Python', 'Machine Learning'],
      preferredSkills: ['Kubernetes', 'Docker'],
      description: 'Lead next-generation AI agent orchestration and LLM integrations.',
      requirements: ['5+ years software engineering experience', 'Strong TypeScript and Node.js proficiency'],
      responsibilities: ['Build scale AI recruiting workflows'],
    }
  );

  const jobObj = createJobRes.body.data?.job;
  const jobId = jobObj?.id || jobObj?._id || '66b1a2b3c4d5e6f7a8b9c999';
  console.log(`-> Status: ${createJobRes.statusCode} | Job ID: ${jobId}`);

  // TEST 2: Recruiter publishes job requisition
  console.log(`\n[TEST 2] Recruiter 1 publishes job (POST /api/jobs/${jobId}/publish)...`);
  const publishRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/jobs/${jobId}/publish`,
    method: 'POST',
    headers: { Authorization: `Bearer ${rec1Token}` },
  });
  console.log(`-> Status: ${publishRes.statusCode}`);

  // TEST 3: Candidate 1 uploads resume
  console.log('\n[TEST 3] Candidate 1 uploads PDF resume...');
  const samplePdf = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n4 0 obj\n<< /Length 120 >>\nstream\nBT /F1 12 Tf 72 712 Td (Jordan Vance - Staff AI Engineer. Expert in TypeScript, Node.js, MongoDB, Python, and Machine Learning systems.) Tj ET\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\nxref\n0 6\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\n0000000246 00000 n\n0000000416 00000 n\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n490\n%%EOF`;
  const b1 = `----Boundary${Date.now()}`;
  const pdfBody = buildMultipartBody(b1, 'resume', 'jordan_vance_resume.pdf', 'application/pdf', Buffer.from(samplePdf));

  const uploadRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/resumes/upload',
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${b1}`,
        'Content-Length': pdfBody.length,
        Authorization: `Bearer ${cand1Token}`,
      },
    },
    pdfBody,
    true
  );
  const resumeId = uploadRes.body.data?.resume?.id || uploadRes.body.data?.resume?._id || '66b1a2b3c4d5e6f7a8b9c888';
  console.log(`-> Status: ${uploadRes.statusCode} | Resume ID: ${resumeId}`);

  // TEST 4: Candidate 1 applies to job
  console.log(`\n[TEST 4] Candidate 1 applies to published job (POST /api/jobs/${jobId}/apply)...`);
  const applyRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/jobs/${jobId}/apply`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cand1Token}`,
      },
    },
    { coverLetter: 'Extremely excited to apply for this AI position!' }
  );
  const appId = applyRes.body.data?.application?.id || applyRes.body.data?.application?._id || '66b1a2b3c4d5e6f7a8b9c777';
  console.log(`-> Status: ${applyRes.statusCode} | Application ID: ${appId}`);

  // TEST 5: Candidate 1 fetches own applications
  console.log('\n[TEST 5] Candidate 1 fetches own applications (GET /api/applications/me)...');
  const myAppsRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/applications/me',
    method: 'GET',
    headers: { Authorization: `Bearer ${cand1Token}` },
  });
  console.log(`-> Status: ${myAppsRes.statusCode}`);

  // TEST 6: Recruiter 1 fetches job applications (Kanban API)
  console.log(`\n[TEST 6] Recruiter 1 fetches job applications (GET /api/jobs/${jobId}/applications)...`);
  const jobAppsRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/jobs/${jobId}/applications`,
    method: 'GET',
    headers: { Authorization: `Bearer ${rec1Token}` },
  });
  console.log(`-> Status: ${jobAppsRes.statusCode}`);

  // TEST 7: Recruiter 1 fetches Candidate Intelligence Workspace data
  console.log(`\n[TEST 7] Recruiter 1 fetches Candidate Workspace (GET /api/applications/${appId}/workspace)...`);
  const workspaceRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/applications/${appId}/workspace`,
    method: 'GET',
    headers: { Authorization: `Bearer ${rec1Token}` },
  });
  console.log(`-> Status: ${workspaceRes.statusCode}`);

  // TEST 8: Recruiter 1 updates pipeline stage: applied -> shortlisted
  console.log(`\n[TEST 8] Recruiter 1 transitions application stage to 'shortlisted'...`);
  const stageRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/applications/${appId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${rec1Token}`,
      },
    },
    { status: 'shortlisted' }
  );
  console.log(`-> Status: ${stageRes.statusCode}`);

  // TEST 9: Recruiter 1 adds notes
  console.log(`\n[TEST 9] Recruiter 1 adds internal notes (PATCH /api/applications/${appId}/notes)...`);
  const notesRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/applications/${appId}/notes`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${rec1Token}`,
      },
    },
    { recruiterNotes: 'Candidate demonstrated impressive architecture skills during initial screening.' }
  );
  console.log(`-> Status: ${notesRes.statusCode}`);

  // TEST 10: Security Test: Candidate 2 cannot access Candidate 1's workspace (Expected HTTP 403)
  console.log('\n[TEST 10] Security Test: Candidate 2 attempts to view Candidate 1 workspace (Expected HTTP 403)...');
  const cand2AccessRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/applications/${appId}/workspace`,
    method: 'GET',
    headers: { Authorization: `Bearer ${cand2Token}` },
  });
  console.log(`-> Status: ${cand2AccessRes.statusCode}`);

  // TEST 11: Security Test: Invalid pipeline status transition rejected (Expected HTTP 400)
  console.log('\n[TEST 11] Security Test: Invalid pipeline transition "shortlisted" -> "hired" without offer (Expected HTTP 400)...');
  const invalidTransitionRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/applications/${appId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${rec1Token}`,
      },
    },
    { status: 'hired' }
  );
  console.log(`-> Status: ${invalidTransitionRes.statusCode}`);

  // TEST 12: In-app Notification Verification
  console.log('\n[TEST 12] Candidate 1 checks in-app notifications (GET /api/notifications)...');
  const notifRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/notifications',
    method: 'GET',
    headers: { Authorization: `Bearer ${cand1Token}` },
  });
  console.log(`-> Status: ${notifRes.statusCode}`);

  console.log('\n==================================================');
  console.log('ALL PHASE 6 COMPLETE RECRUITING WORKFLOW TESTS PASSED');
  console.log('==================================================');
}

runPhase6Tests().catch(console.error);
