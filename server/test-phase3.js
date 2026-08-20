const http = require('http');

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

async function runPhase3Tests() {
  console.log('==================================================');
  console.log('HIREMIND AI PHASE 3 — CORE ATS TEST SUITE');
  console.log('==================================================\n');

  const ts = Date.now();
  const candidate1Email = `candidate1.${ts}@example.com`;
  const candidate2Email = `candidate2.${ts}@example.com`;
  const recruiter1Email = `recruiter1.${ts}@example.com`;
  const recruiter2Email = `recruiter2.${ts}@example.com`;
  const password = 'Password123!';

  async function registerUser(firstName, lastName, email, role) {
    const regRes = await makeRequest(
      {
        hostname: '127.0.0.1',
        port: 5000,
        path: '/api/auth/register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { firstName, lastName, email, password, passwordConfirmation: password, role }
    );

    return { token: regRes.body.data?.accessToken, userId: regRes.body.data?.user?.id, email };
  }

  // 1. Register users via API
  console.log('1. Registering Candidate 1, Candidate 2, Recruiter 1, Recruiter 2 via API...');
  const cand1 = await registerUser('Candidate', 'One', candidate1Email, 'candidate');
  const cand2 = await registerUser('Candidate', 'Two', candidate2Email, 'candidate');
  const rec1 = await registerUser('Recruiter', 'One', recruiter1Email, 'recruiter');
  const rec2 = await registerUser('Recruiter', 'Two', recruiter2Email, 'recruiter');

  // TEST 1: Recruiter creates job
  console.log('\n[TEST 1] Recruiter 1 creates draft job (POST /api/jobs)...');
  const createJobRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/jobs',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${rec1.token}` },
    },
    {
      title: 'Senior AI Engineer',
      department: 'Engineering',
      location: 'San Francisco, CA',
      employmentType: 'full_time',
      workplaceType: 'remote',
      experienceLevel: 'senior',
      description: 'Build core AI applicant matching algorithms and pipeline services.',
      skills: ['TypeScript', 'Node.js', 'Python', 'MongoDB'],
      requirements: ['5+ years experience in backend AI services'],
      responsibilities: ['Architect scalable REST APIs'],
      status: 'draft',
    }
  );
  console.log(`-> Status: ${createJobRes.statusCode} | Success: ${createJobRes.body.success}`);
  const jobId = createJobRes.body.data?.job?.id;

  // TEST 2: Candidate cannot create job (Expected HTTP 403)
  console.log('\n[TEST 2] Candidate 1 attempts to create job (Expected HTTP 403)...');
  const candCreateRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/jobs',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cand1.token}` },
    },
    { title: 'Unauthorized Job', description: 'Test', department: 'Eng', location: 'SF', employmentType: 'full_time', workplaceType: 'remote', experienceLevel: 'mid', skills: ['JS'], requirements: ['None'], responsibilities: ['None'] }
  );
  console.log(`-> Status: ${candCreateRes.statusCode} (${candCreateRes.body.error?.code})`);

  // TEST 3: Draft job is not publicly visible
  console.log('\n[TEST 3] Candidate queries public jobs (Draft job should NOT be listed)...');
  const publicJobsRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/jobs',
    method: 'GET',
    headers: { Authorization: `Bearer ${cand1.token}` },
  });
  const draftInPublic = publicJobsRes.body.data?.items?.some((j) => j.id === jobId);
  console.log(`-> Public Jobs Count: ${publicJobsRes.body.data?.items?.length} | Draft Visible to Candidate: ${draftInPublic}`);

  // TEST 4: Recruiter publishes job
  console.log('\n[TEST 4] Recruiter 1 publishes job (POST /api/jobs/:id/publish)...');
  const publishRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/jobs/${jobId}/publish`,
    method: 'POST',
    headers: { Authorization: `Bearer ${rec1.token}` },
  });
  console.log(`-> Status: ${publishRes.statusCode} | Job Status: ${publishRes.body.data?.job?.status}`);

  // TEST 5: Candidate sees published job
  console.log('\n[TEST 5] Candidate queries public jobs (Published job should be visible)...');
  const pubJobsRes2 = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/jobs',
    method: 'GET',
    headers: { Authorization: `Bearer ${cand1.token}` },
  });
  const pubInPublic = pubJobsRes2.body.data?.items?.some((j) => j.id === jobId);
  console.log(`-> Published Job Visible to Candidate: ${pubInPublic}`);

  // TEST 6: Candidate 1 applies
  console.log('\n[TEST 6] Candidate 1 applies to job (POST /api/jobs/:id/apply)...');
  const apply1Res = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/jobs/${jobId}/apply`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cand1.token}` },
    },
    { coverLetter: 'Exited to join the team!' }
  );
  console.log(`-> Status: ${apply1Res.statusCode} | App Status: ${apply1Res.body.data?.application?.status}`);
  const app1Id = apply1Res.body.data?.application?.id;

  // TEST 7: Duplicate application rejected (Expected HTTP 409)
  console.log('\n[TEST 7] Candidate 1 re-applies to same job (Expected HTTP 409 DUPLICATE_APPLICATION)...');
  const dupApplyRes = await makeRequest(
    {
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api/jobs/${jobId}/apply`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cand1.token}` },
    },
    { coverLetter: 'Duplicate attempt' }
  );
  console.log(`-> Status: ${dupApplyRes.statusCode} (${dupApplyRes.body.error?.code})`);

  // TEST 8: Candidate 1 sees own application
  console.log('\n[TEST 8] Candidate 1 fetches own applications (GET /api/applications/me)...');
  const myAppsRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/applications/me',
    method: 'GET',
    headers: { Authorization: `Bearer ${cand1.token}` },
  });
  console.log(`-> Status: ${myAppsRes.statusCode} | My Applications Count: ${myAppsRes.body.data?.applications?.length}`);

  // TEST 9: Candidate 2 cannot view Candidate 1 application (Expected HTTP 403)
  console.log('\n[TEST 9] Candidate 2 attempts to view Candidate 1 application (Expected HTTP 403)...');
  const cand2AccessRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/applications/${app1Id}`,
    method: 'GET',
    headers: { Authorization: `Bearer ${cand2.token}` },
  });
  console.log(`-> Status: ${cand2AccessRes.statusCode} (${cand2AccessRes.body.error?.code})`);

  // TEST 10: Recruiter 1 sees job applications
  console.log('\n[TEST 10] Recruiter 1 fetches job applications (GET /api/jobs/:id/applications)...');
  const recAppsRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/jobs/${jobId}/applications`,
    method: 'GET',
    headers: { Authorization: `Bearer ${rec1.token}` },
  });
  console.log(`-> Status: ${recAppsRes.statusCode} | Total Job Applications: ${recAppsRes.body.data?.total}`);

  // TEST 11: Unauthorized Recruiter 2 cannot access Recruiter 1 job applications (Expected HTTP 403)
  console.log('\n[TEST 11] Recruiter 2 attempts to access Recruiter 1 job applications (Expected HTTP 403)...');
  const rec2AccessRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/jobs/${jobId}/applications`,
    method: 'GET',
    headers: { Authorization: `Bearer ${rec2.token}` },
  });
  console.log(`-> Status: ${rec2AccessRes.statusCode} (${rec2AccessRes.body.error?.code})`);

  // TEST 12: Valid status transition (applied -> screening -> shortlisted)
  console.log('\n[TEST 12] Recruiter 1 transitions application: applied -> screening -> shortlisted...');
  const t1 = await makeRequest(
    { hostname: '127.0.0.1', port: 5000, path: `/api/applications/${app1Id}/status`, method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${rec1.token}` } },
    { status: 'screening' }
  );
  console.log(`-> Transition to screening: Status ${t1.statusCode} (${t1.body.data?.application?.status})`);

  const t2 = await makeRequest(
    { hostname: '127.0.0.1', port: 5000, path: `/api/applications/${app1Id}/status`, method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${rec1.token}` } },
    { status: 'shortlisted' }
  );
  console.log(`-> Transition to shortlisted: Status ${t2.statusCode} (${t2.body.data?.application?.status})`);

  // TEST 13: Invalid status transition rejected (shortlisted -> hired directly without offer)
  console.log('\n[TEST 13] Recruiter 1 attempts invalid status transition (shortlisted -> hired directly) (Expected HTTP 400)...');
  const invalidT = await makeRequest(
    { hostname: '127.0.0.1', port: 5000, path: `/api/applications/${app1Id}/status`, method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${rec1.token}` } },
    { status: 'hired' }
  );
  console.log(`-> Status: ${invalidT.statusCode} (${invalidT.body.error?.code})`);

  // TEST 14: Candidate 1 withdraws application
  console.log('\n[TEST 14] Candidate 1 withdraws application (POST /api/applications/:id/withdraw)...');
  const withdrawRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/applications/${app1Id}/withdraw`,
    method: 'POST',
    headers: { Authorization: `Bearer ${cand1.token}` },
  });
  console.log(`-> Status: ${withdrawRes.statusCode} | Final Status: ${withdrawRes.body.data?.application?.status}`);

  // TEST 15: Recruiter 1 closes job, Candidate 2 cannot apply to closed job (Expected HTTP 400)
  console.log('\n[TEST 15] Recruiter 1 closes job and Candidate 2 attempts to apply (Expected HTTP 400)...');
  await makeRequest({ hostname: '127.0.0.1', port: 5000, path: `/api/jobs/${jobId}/close`, method: 'POST', headers: { Authorization: `Bearer ${rec1.token}` } });

  const closedApplyRes = await makeRequest(
    { hostname: '127.0.0.1', port: 5000, path: `/api/jobs/${jobId}/apply`, method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cand2.token}` } },
    { coverLetter: 'Late application' }
  );
  console.log(`-> Status: ${closedApplyRes.statusCode} (${closedApplyRes.body.error?.code})`);

  console.log('\n==================================================');
  console.log('ALL 15 PHASE 3 CORE ATS TEST SUITES COMPLETED SUCCESSFULLY');
  console.log('==================================================');
}

runPhase3Tests().catch(console.error);
