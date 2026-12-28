// GA4 Data API 에서 접속자 수와 국가별 접속자 수를 가져와 JSON 으로 저장한다. 외부 패키지 없음.
import { createSign } from "node:crypto";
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

let key;
try {
  key = JSON.parse(process.env.GA_SERVICE_ACCOUNT_KEY || "");
} catch {
  fail("GA_SERVICE_ACCOUNT_KEY 가 올바른 JSON 이 아닙니다. 내려받은 키 파일의 내용 전체를 넣어 주세요.");
}
if (!key.client_email || !key.private_key) fail("GA_SERVICE_ACCOUNT_KEY 에 client_email 또는 private_key 가 없습니다.");

async function post(url, options) {
  const response = await fetch(url, { method: "POST", signal: AbortSignal.timeout(30000), ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    fail(`요청 실패 (${response.status}): ${body.error?.message || body.error_description || body.error || "알 수 없는 오류"}`);
  }
  return body;
}

async function getAccessToken() {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: key.client_email,
    scope: "https://www.googleapis.com/auth/analytics.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 600,
  })}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(key.private_key, "base64url");
  const body = await post("https://oauth2.googleapis.com/token", {
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }),
  });
  return body.access_token;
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
const { reports } = await post(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:batchRunReports`, {
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({
    requests: [total("today"), total("27daysAgo"), total(START_DATE), byCountry("27daysAgo"), byCountry(START_DATE)],
  }),
});

const readTotal = (report) => Number(report.rows?.[0]?.metricValues[0].value || 0);
const readCountries = (report) =>
  (report.rows || []).map((row) => ({ code: row.dimensionValues[0].value, users: Number(row.metricValues[0].value) }));

const stats = {
  updatedAt: new Date().toISOString(),
  since: START_DATE,
  today: readTotal(reports[0]),
  recent: { users: readTotal(reports[1]), countries: readCountries(reports[3]) },
  all: { users: readTotal(reports[2]), countries: readCountries(reports[4]) },
};

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, JSON.stringify(stats));
console.log(`저장 완료: 오늘 ${stats.today}, 최근 28일 ${stats.recent.users}, 전체 ${stats.all.users}, 국가 ${stats.all.countries.length}곳`);
