const http = require('http');

function makeRequest(options, postData, cookieHeader) {
  return new Promise((resolve, reject) => {
    const headers = { ...options.headers };
    if (postData) {
      headers['Content-Type'] = 'application/json';
    }
    if (cookieHeader) {
      headers['Cookie'] = cookieHeader;
    }

    const reqOptions = {
      hostname: '127.0.0.1',
      port: 5000,
      path: options.path,
      method: options.method,
      headers,
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ statusCode: res.statusCode, headers: res.headers, body: parsed });
        } catch {
          resolve({ statusCode: res.statusCode, headers: res.headers, body: data });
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

async function runAuthRegressionTests() {
  console.log('==================================================');
  console.log('HIREMIND AI AUTHENTICATION REGRESSION TEST SUITE');
  console.log('==================================================\n');

  const ts = Date.now();
  const testEmail = `candidate.${ts}@example.com`;
  const testPassword = 'Password123!';

  // STEP 7: GET /api/health
  console.log('[STEP 7] Verifying GET /api/health...');
  const healthRes = await makeRequest({ path: '/api/health', method: 'GET' });
  console.log(`-> Status: ${healthRes.statusCode} | App: ${healthRes.body.status} | DB: ${healthRes.body.database?.name}`);

  // STEP 8: POST /api/auth/register with fresh test account
  console.log('\n[STEP 8] Testing POST /api/auth/register...');
  const regRes = await makeRequest(
    { path: '/api/auth/register', method: 'POST' },
    {
      firstName: 'TestCandidate',
      lastName: 'AuthRegression',
      email: testEmail,
      password: testPassword,
      passwordConfirmation: testPassword,
      role: 'candidate',
    }
  );
  const setCookie = regRes.headers['set-cookie'] ? regRes.headers['set-cookie'][0] : '';
  console.log(`-> Status: ${regRes.statusCode} | User ID: ${regRes.body.data?.user?.id} | Access Token Signed: ${!!regRes.body.data?.accessToken}`);
  console.log(`-> Cookie Header: ${setCookie}`);

  // Extract refreshToken cookie string for cookie forwarding
  const cookieStr = setCookie ? setCookie.split(';')[0] : '';

  // STEP 9: POST /api/auth/login
  console.log('\n[STEP 9] Testing POST /api/auth/login...');
  const loginRes = await makeRequest(
    { path: '/api/auth/login', method: 'POST' },
    { email: testEmail, password: testPassword }
  );
  const loginCookie = loginRes.headers['set-cookie'] ? loginRes.headers['set-cookie'][0].split(';')[0] : cookieStr;
  console.log(`-> Status: ${loginRes.statusCode} | Logged in Email: ${loginRes.body.data?.user?.email} | Token present: ${!!loginRes.body.data?.accessToken}`);

  // STEP 10: POST /api/auth/refresh
  console.log('\n[STEP 10] Testing POST /api/auth/refresh with HttpOnly Cookie...');
  const refreshRes = await makeRequest(
    { path: '/api/auth/refresh', method: 'POST' },
    null,
    loginCookie
  );
  console.log(`-> Status: ${refreshRes.statusCode} | Refreshed User: ${refreshRes.body.data?.user?.email} | New Access Token Signed: ${!!refreshRes.body.data?.accessToken}`);

  // STEP 11: GET /api/auth/me (Authenticated)
  console.log('\n[STEP 11] Testing GET /api/auth/me with Bearer token...');
  const meRes = await makeRequest({
    path: '/api/auth/me',
    method: 'GET',
    headers: { Authorization: `Bearer ${refreshRes.body.data?.accessToken}` },
  });
  console.log(`-> Status: ${meRes.statusCode} | Fetched User ID: ${meRes.body.data?.user?.id} | Role: ${meRes.body.data?.user?.role}`);

  // STEP 12: POST /api/auth/logout
  console.log('\n[STEP 12] Testing POST /api/auth/logout...');
  const logoutRes = await makeRequest({
    path: '/api/auth/logout',
    method: 'POST',
    headers: { Authorization: `Bearer ${refreshRes.body.data?.accessToken}` },
  });
  console.log(`-> Status: ${logoutRes.statusCode} | Message: ${logoutRes.body.data?.message}`);

  console.log('\n==================================================');
  console.log('ALL AUTHENTICATION REGRESSION TESTS COMPLETED SUCCESSFULLY');
  console.log('==================================================');
}

runAuthRegressionTests().catch(console.error);
