# 오늘의 운세 & 로또 번호

GitHub Actions의 `workflow_dispatch`로 직접 실행하면 Gemini가 오늘의 운세를 작성하고, Node.js가 로또 6/45 번호 6개를 무작위 추첨한 뒤 GitHub Issue로 발행합니다.

## 1. Repository 설정

Settings → Secrets and variables → Actions에서 아래 항목을 등록합니다.

### Secrets
| 이름 | 값 |
|---|---|
| `GEMINI_API_KEY` | Google AI Studio에서 발급한 Gemini API 키 |

### Variables
| 이름 | 예시 | 설명 |
|---|---|---|
| `GEMINI_MODEL` | `gemini-2.5-flash` | 사용할 Gemini 모델 ID |
| `GEMINI_PROMPT` | 아래 프롬프트 예시 | 오늘의 운세 생성을 위한 지시문 |

프롬프트 예시:

```text
한국어로 오늘의 운세를 작성해 주세요. 전체운, 금전운, 일/학업운, 대인관계운, 건강운을 구분하고 각 항목을 간결하고 재미있게 설명해 주세요. 긍정적이고 따뜻한 어조를 사용하되 운세는 오락·참고용임을 전제로 단정적인 예언은 피해주세요. 마지막에 오늘의 행운의 색과 행운의 키워드를 제시해 주세요.
```

변수 이름은 위 표의 영문 이름을 그대로 사용합니다. Secret이나 Variable 값은 코드에 저장하지 않습니다.

## 2. 실행 방법

1. GitHub 저장소의 **Actions** 탭으로 이동합니다.
2. **오늘의 운세와 로또 번호 발행** 워크플로를 선택합니다.
3. **Run workflow**를 누릅니다.
4. 실행이 완료되면 Issues 탭에서 오늘의 운세와 로또 번호를 확인합니다.

## 3. 동작 방식

1. Ubuntu 실행 환경에서 Node.js 22를 준비합니다.
2. `GEMINI_MODEL`, `GEMINI_PROMPT` 변수와 `GEMINI_API_KEY` Secret을 읽습니다.
3. Gemini API를 호출해 오늘의 운세를 생성합니다.
4. Node.js의 암호학적 난수 생성기(`crypto.randomInt`)로 1~45 중 중복 없는 번호 6개를 추첨하고 오름차순 정렬합니다.
5. GitHub Actions의 `GITHUB_TOKEN`으로 제목과 본문을 갖춘 Issue를 생성합니다.

로또 번호는 매 실행마다 독립적으로 무작위 추첨됩니다. 당첨을 예측하거나 보장하지 않습니다.

## 4. 권한 및 보안

워크플로에는 Issue 생성에 필요한 `issues: write` 권한만 부여합니다. Gemini API 키는 GitHub Actions Secret으로만 전달하며 로그에 출력하지 않습니다. 워크플로를 실행하려면 저장소의 Actions 사용 권한이 필요합니다.
