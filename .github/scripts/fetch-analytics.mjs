// GA4 Data API 에서 접속자 수, 국가별 접속자 수, 많이 본 페이지를 가져와 JSON 으로 저장한다. 외부 패키지 없음.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const START_DATE = "2026-08-01"; // 블로그에 애널리틱스를 적용한 날

function fail(message) {
  console.error(message);
  process.exit(1);
}

const output = process.argv[2] || "analytics.json";
const propertyId = (process.env.GA_PROPERTY_ID || "").trim();
if (!/^\d+$/.test(propertyId)) fail("GA_PROPERTY_ID 가 없거나 숫자가 아닙니다. G- 로 시작하는 측정 ID 가 아니라 숫자 속성 ID 를 넣어 주세요.");

// 비밀 키 대신 GitHub Actions 의 OIDC 토큰으로 구글에 로그인한다 (Workload Identity Federation).
const provider = process.env.GCP_IDENTITY_PROVIDER;
const serviceAccount = process.env.GCP_SERVICE_ACCOUNT;
const oidcUrl = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
const oidcToken = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
if (!provider || !serviceAccount) fail("GCP_IDENTITY_PROVIDER 또는 GCP_SERVICE_ACCOUNT 가 없습니다.");
if (!oidcUrl || !oidcToken) fail("GitHub OIDC 토큰을 요청할 수 없습니다. 워크플로에 id-token: write 권한이 필요합니다.");

async function request(step, url, options) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000), ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    fail(`${step} 실패 (${response.status}): ${body.error?.message || body.error_description || body.error || "알 수 없는 오류"}`);
  }
  return body;
}

async function getAccessToken() {
  const audience = `//iam.googleapis.com/${provider}`;
  const github = await request("GitHub 토큰 요청", `${oidcUrl}&audience=${encodeURIComponent(`https:${audience}`)}`, {
    headers: { Authorization: `Bearer ${oidcToken}` },
  });
  const federated = await request("구글 토큰 교환", "https://sts.googleapis.com/v1/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      audience,
      scope: "https://www.googleapis.com/auth/cloud-platform",
      requested_token_type: "urn:ietf:params:oauth:token-type:access_token",
      subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
      subject_token: github.value,
    }),
  });
  const account = await request(
    "서비스 계정 토큰 발급",
    `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${serviceAccount}:generateAccessToken`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${federated.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ scope: ["https://www.googleapis.com/auth/analytics.readonly"], lifetime: "600s" }),
    },
  );
  return account.accessToken;
}

const metrics = [{ name: "activeUsers" }];
const total = (startDate) => ({ dateRanges: [{ startDate, endDate: "today" }], metrics });
const byCountry = (startDate) => ({
  ...total(startDate),
  dimensions: [{ name: "countryId" }],
  orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
  limit: "250",
});

const token = await getAccessToken();
const query = (step, method, body) =>
  request(step, `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:${method}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
// batchRunReports 는 한 번에 5개까지만 받으므로 페이지별 조회는 따로 보낸다.
const [{ reports }, pages] = await Promise.all([
  query("애널리틱스 조회", "batchRunReports", {
    requests: [total("today"), total("27daysAgo"), total(START_DATE), byCountry("27daysAgo"), byCountry(START_DATE)],
  }),
  query("페이지별 조회", "runReport", {
    ...total(START_DATE),
    dimensions: [{ name: "pagePath" }],
    orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }, { dimension: { dimensionName: "pagePath" } }],
    limit: "100",
  }),
]);

const readTotal = (report) => Number(report.rows?.[0]?.metricValues[0].value || 0);
const readCountries = (report) =>
  (report.rows || []).map((row) => ({ code: row.dimensionValues[0].value, users: Number(row.metricValues[0].value) }));

const stats = {
  updatedAt: new Date().toISOString(),
  since: START_DATE,
  today: readTotal(reports[0]),
  recent: { users: readTotal(reports[1]), countries: readCountries(reports[3]) },
  all: { users: readTotal(reports[2]), countries: readCountries(reports[4]) },
  pages: (pages.rows || []).map((row) => ({ path: row.dimensionValues[0].value, users: Number(row.metricValues[0].value) })),
};

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, JSON.stringify(stats));
console.log(`저장 완료: 오늘 ${stats.today}, 최근 28일 ${stats.recent.users}, 전체 ${stats.all.users}, 국가 ${stats.all.countries.length}곳, 페이지 ${stats.pages.length}개`);
