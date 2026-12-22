const { randomInt } = require('node:crypto');

const required = ['GEMINI_API_KEY', 'GEMINI_MODEL', 'GEMINI_PROMPT', 'GITHUB_TOKEN', 'GITHUB_REPOSITORY'];
const missing = required.filter((key) => !process.env[key]?.trim());

if (missing.length) {
  throw new Error(`필수 Secret/Variable이 설정되지 않았습니다: ${missing.join(', ')}`);
}

function getKoreanDate() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function drawLottoNumbers() {
  const numbers = new Set();
  while (numbers.size < 6) numbers.add(randomInt(1, 46));
  return [...numbers].sort((a, b) => a - b);
}

async function generateFortune(date) {
  const model = process.env.GEMINI_MODEL.trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': process.env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: process.env.GEMINI_PROMPT }] },
      contents: [{
        role: 'user',
        parts: [{ text: `오늘은 ${date}입니다. 이 날짜를 기준으로 오늘의 운세를 한국어 Markdown으로 작성해 주세요.` }],
      }],
      generationConfig: { temperature: 0.8, maxOutputTokens: 2048 },
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`Gemini API 요청 실패 (HTTP ${response.status}): ${payload.error?.message || response.statusText}`);
  }

  const fortune = payload.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();

  if (!fortune) throw new Error('Gemini API 응답에 운세 텍스트가 없습니다.');
  return fortune;
}

async function createIssue(title, body) {
  const [owner, repo] = process.env.GITHUB_REPOSITORY.split('/');
  if (!owner || !repo) throw new Error('GITHUB_REPOSITORY 형식이 올바르지 않습니다.');

  const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues`, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, body }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`GitHub Issue 생성 실패 (HTTP ${response.status}): ${payload.message || response.statusText}`);
  }
  return payload.html_url;
}

async function main() {
  const date = getKoreanDate();
  console.log(`오늘의 운세 생성 시작: ${date}`);

  const fortune = await generateFortune(date);
  const lottoNumbers = drawLottoNumbers();
  const lottoText = lottoNumbers.map((number) => String(number).padStart(2, '0')).join(' · ');

  const title = `[오늘의 운세] ${date} | 행운의 로또 번호`;
  const body = [
    `# 🔮 ${date} 오늘의 운세`,
    '',
    fortune,
    '',
    '---',
    '',
    '## 🎱 오늘의 로또 6/45',
    '',
    `**${lottoText}**`,
    '',
    '> Node.js crypto 기반으로 1~45에서 중복 없이 무작위 추첨한 번호입니다. 당첨을 보장하거나 예측하지 않으며 재미와 참고를 위한 결과입니다.',
    '',
    '---',
    '',
    '<sub>이 Issue는 GitHub Actions workflow_dispatch 실행으로 자동 생성되었습니다.</sub>',
  ].join('\n');

  const issueUrl = await createIssue(title, body);
  console.log(`Issue 생성 완료: ${issueUrl}`);
  console.log(`로또 번호: ${lottoText}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
