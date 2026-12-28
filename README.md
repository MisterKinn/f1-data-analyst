# Kongboda Motorsports

## 꽁보다 모터스포츠 웹 UI

랩 비교 화면에서는 속도 그래프를 먼저 보여 줍니다. 텔레메트리 탭을 열면 전체 그래프를 볼 수 있습니다. 서킷을 바꾼 뒤 브라우저 뒤로가기를 누르면 이전 서킷과 DRS 등 계산 설정이 복원됩니다. 저장된 결과가 있으면 계산 엔진을 불러오기 전에 표시합니다.

비교 지도에서 청록색은 상위 두 차 중 1위, 주황색은 2위가 해당 구간을 빠르게 통과한 곳입니다. 색이 진할수록 두 차의 구간 차이가 큽니다. 코너를 선택하면 주변 약 150m의 시간 차와 선택 지점의 속도를 확인할 수 있습니다. 모델이 제공하는 두 랩의 1σ 범위가 겹치면 ‘박빙’으로 표시합니다. 격차 자체의 신뢰구간은 검증되지 않았습니다.

대표 대결은 사전 계산하고, 최근 여섯 결과는 탭 안에서 재사용합니다. 같은 브라우저로 다시 방문하면 최근 결과 최대 8개를 기기에서 불러옵니다. 예보와 드라이버 선택 결과는 기기에 저장하지 않습니다. 계산 코드나 서킷 데이터가 바뀌면 이전 버전의 결과는 사용하지 않습니다. 브라우저에서 사이트 데이터를 지우면 저장된 결과도 삭제됩니다.

모바일 상단의 ‘서킷 · 차 변경’으로 설정을 열고 ‘다른 차로 재대결’로 상대를 변경하세요. 대결 링크의 미리보기 이미지는 공개된 차와 서킷, 수동 날씨를 사용해 서버에서 계산합니다.

LapSim에서 두 대 이상을 비교하면 상위 두 차의 구간별 득실을 볼 수 있습니다. 속도 그래프를 드래그하거나 슬라이더의 방향키를 눌러 서킷 위치와 누적 격차를 확인하세요. 중간 기록은 속도로 추정하고, 구간 기록이 있으면 각 경계에서 맞춥니다. 예선 비교는 해당 연도의 F1 폴 구간 기록과 구간 보정 전 모델값을 사용합니다. 독립 검증용 오차가 아닙니다.

‘조건 하나만 바꿔 보기’는 같은 주행선과 출력 사용 구간에서 기온·무게·풍속을 각각 바꿔 다시 계산합니다. ‘결과 카드 · PNG’에서 재현 가능한 조건을 QR로 공유할 수 있습니다. QR은 브라우저에서 생성하며, 예보·드라이버·개별 설정 변경처럼 링크로 복원할 수 없는 조건에서는 기존 PNG 저장을 사용합니다.

LapSim 결과에서 지원하는 차와 서킷을 가상 그랑프리로 보낼 수 있습니다. 수동 날씨 6개 값은 그대로 적용하며, 세션별 날씨를 쓰던 경우에는 공통 조건(기온 25°C, 노면 35°C)으로 대결합니다. 피트 전략 설계에는 서킷만 전달합니다. 같은 탭의 복귀 링크로 원래 조건을 다시 열 수 있습니다.

최근 실행 10건과 즐겨찾기 20건은 현재 브라우저에만 저장됩니다. 같은 서킷의 직전 조건과 비교하거나 항목별로 삭제할 수 있습니다. ‘분석 질문 만들기’는 같은 탭에서 수정하고 복사할 수 있는 초안을 만들며 AI로 자동 전송하지 않습니다.

KR-01의 레이더 차트는 네 가지 설계 특성을 단계로 표시합니다. 이 브라우저에 한 설계를 저장하거나 기준 차와의 대결 링크를 복사할 수 있습니다. 설계를 바꿔 다시 달리면 완주 결과에서 직전 설계와 윙 한 단계 변경 효과를 같은 조건으로 다시 계산합니다.

F1 차가 있는 대결은 **최종 결과 → 피트 전략 비교**에서 해당 서킷의 전체 경기 거리로 1스톱과 2스톱을 비교합니다. OpenF1 건조 랩 기반 모델이 연료 소모와 노면 변화를 합산하고 타이어 마모와 피트 손실을 반영합니다. 비는 별도 가정으로, 강우 이후 기준 랩의 25%(슬릭) 또는 10%(인터)를 더합니다. 인터는 미디엄 페이스와 마모를 가정합니다. 피트 손실은 교체 직후 랩에 반영하며 누적 격차가 음수면 1스톱이 앞섭니다. 기존 고스트 대결과 챔피언십 순위는 그대로 유지됩니다.

가상 그랑프리에서 **나만의 레이싱카**를 열면 F1 2019 기준 차를 복제한 KR-01에 개발 예산 6점을 배분할 수 있습니다. 엔진 출력·경량화·윙은 각각 0~4점이며, 윙을 높이면 다운포스와 공기 저항이 함께 증가합니다. 가상의 설계 규칙이며 기존 차의 성능값은 바뀌지 않습니다.

**가상 챔피언십**을 열면 같은 출전 차와 조건으로 선택한 서킷부터 총 세 곳을 달립니다. 순위별로 25·18·15·12·10·8점을 받고 동률이면 같은 순위의 점수를 받습니다. 완주 후 **격차와 추월 다시 보기**에서 두 차의 같은 지점 통과 시각을 비교하고 역전 구간을 0.5배속으로 볼 수 있습니다. 각 차가 독립적으로 달린 기록을 겹친 결과이므로 실제 추월이나 방어를 재현하지 않습니다.

친구에게 도전장을 보내려면 가상 그랑프리에서 조건을 적용한 뒤 도전장 링크를 복사합니다. 받는 사람이 우승 차를 고르면 자동으로 출발합니다. 선택은 브라우저에서만 처리하며 새로고침하면 초기화됩니다. 일반 대결 링크는 결과를, 도전장 링크는 출전 차를 미리 보여줍니다. 메신저마다 미리보기 캐시와 표시 방식이 다릅니다.

운영자는 로그인 후 `/usage`에서 한국 시간 기준 최근 7일간의 활동을 확인합니다. 주요 8개 페이지에서 사용자가 조작할 때와 그랑프리 기능을 사용할 때 페이지 로드당 항목별로 한 번 집계합니다. 브라우저 수는 로컬 저장소의 날짜에 기반한 추정치입니다. 중복 탭, 저장 차단, 추적 거부와 자동 요청의 영향을 받습니다. 일일 합계 1,000건 이후 기록을 중단합니다. 기존 Firestore의 일별 합계만 사용하며 읽기와 함수 호출은 별도입니다.

가상 그랑프리(`/grand-prix`)에서 2~6대를 고르고 완주하면 포디움과 선두 두 차의 직선·코너별 시간 차를 볼 수 있습니다. 같은 한 랩을 반복하며 차량 간섭·마모·피트스톱은 제외합니다. 재대결은 서킷만 바꿔 이전 순위와 비교합니다. 대결 링크는 적용한 조건과 직전 서킷을 담습니다.

예선 리플레이(`/grand-prix?preset=archive`)는 TracingInsights의 2023·2024년 건조 예선 기록이 모두 있는 15개 서킷을 지원합니다. 각 시즌 세션 최고 기록을 그대로 사용합니다. 지도 위치와 구간 격차는 속도 자료를 거리별로 보간해 계산한 추정값입니다. 두 시즌의 드라이버와 환경이 다를 수 있습니다. `node scripts/gp-replay.mjs`로 저장소의 예선 자료에서 표시용 데이터를 재생성합니다. LapSim 학습이나 보정에는 사용하지 않습니다.

홈에서 차 설계 · 고스트 레이스(`/garage`)를 엽니다. F1 2025 기반의 가상 차에 내연기관 출력, 무게, 공기저항, 다운포스를 입력합니다. 상대 두 대와 서킷 세 곳을 고르고 적용하면 주소에 설정이 반영됩니다. 고스트는 1라운드에서 같은 거리를 지난 시간으로 비교합니다. 챔피언십 표의 서킷을 선택하면 그 라운드가 먼저 재생 가능한 상태로 열립니다. 스토리 저장은 적용된 결과를 1080×1920 PNG로 만듭니다.

서킷별 차량 보정 없이 건조 노면에서 계산합니다. 랩타임 민감도는 각 항목을 독립적으로 변경한 결과이며 입력 범위 끝에서는 증감 방향이 바뀝니다. 챔피언십은 밀리초 단위 순위에 따라 10·6·4점을 부여하고 동점자는 해당 순위의 점수를 균등 분배합니다.

기본 홈은 몬자에서 2027년 F1 차와 2026년 F1 차의 예상 랩타임을 비교합니다. `KONGBODA_FEATURES=all`은 이전 전체 사이트 검증용입니다.

- 홈의 What if에서 스파, 모나코, 몬자, 르망 대결을 엽니다. 결과 해설은 가장 빠른 두 차량 기준입니다. 실측 비교는 선택한 첫 차량 기준이며 보정에 쓰인 기록은 예측 정확도의 독립적인 검증 자료로 사용할 수 없습니다.
- LapSim의 서킷 적합도에서 첫 차량과 비교 차량 한 대를 선택해 전체 서킷을 계산합니다. 한 대만 선택하면 2026년 F1을 기준으로 삼고 2026년 F1은 2025년 F1과 비교합니다. `/api/lapsim/fit?car=2026&vs=2025&start=0`은 10개씩 반환합니다. 기온 25°C, 노면 35°C, 습도 50%, 1013 hPa, 무풍에서 기본 커널과 차량 제원을 사용하며 세션별 보정과 개별 설정은 제외합니다. 상대 랩타임에서 첫 차량 랩타임을 빼고 상대 랩타임으로 나눈 비율입니다. 직선은 곡률 반경이 1km를 넘는 표본입니다.
- 기록 저장은 브라우저에 최근 20건의 랩타임과 비교 경로를 저장합니다. 다시 열면 현재 모델로 계산하며 실시간 예보와 세부 설정은 복원하지 않습니다.
- `/strategy?track=monza&challenge=1`에서 모델 최적 시간과 1초 이내를 목표로 도전합니다. 제출한 결과는 링크로 공유할 수 있습니다.

- `/simulation?track=monza&car=2027&vs=wec-lmh&vs2=2026#compare`에서 세 차량의 리플레이와 코너별 비교를 확인합니다. 링크는 서킷과 차량, 직접 설정한 날씨를 저장합니다. 실시간 예보는 저장하지 않습니다. 구간 격차는 모델 속도를 적분하고 계산 랩에 맞춰 정규화한 추정치입니다.
- 피트 전략을 수정하면 구간별 랩 수와 입력 오류가 표시됩니다. 전략 비교를 누른 뒤 전략 링크 복사로 서킷, 경기, 타이어와 피트 랩을 공유할 수 있습니다.
- `/strategy`에서 드라이 타이어 두 종류 이상과 피트 랩을 고릅니다. 기존 탐색과 동일하게 1스톱은 각 8랩, 2스톱은 각 6랩 이상입니다. 과거 경기 재현과 시즌 모델을 구분합니다.
- `/setup?wet=1`에서 웻 셋업과 공력에 따른 랩·최고속 변화를, `/bop`에서 중량·출력 민감도를 봅니다.
- `/racing`에서 일정, 결과, 순위를 확인합니다. F1은 Jolpica 실패 시 종료 2시간이 지난 최근 레이스의 OpenF1 잠정 순위를 사용합니다. 해당 레이스 엔트리에 없는 드라이버는 번호로 표시합니다. WEC는 Al Kamel 공개 자료를 사용합니다.
- `/ai`에서 AI 연결 방법을 확인합니다. LapSim의 AI 질문 복사는 사용자가 직접 대화에 붙여 넣는 방식입니다.
`/story`에서 브랜드 의미와 분석 방식을 확인할 수 있습니다.
`/championships/f1`은 기존 `/live` 연결 및 시즌별 드라이버·팀 순위 조회,
`/championships/wec`는 Al Kamel 시즌 → 이벤트 → 문서 → CSV/PDF 조회를 제공합니다.
브라우저 데이터 조회도 기존 인증된 `/mcp`를 사용하며 접근 권한은 바뀌지 않습니다.

대회 카드는 `worker/website.js`의 `championships` 목록 한 곳에서 관리합니다.
현재 지원 모드는 `f1`, `wec`이며 새 대회는 실제 데이터 기능과 브라우저 어댑터를
먼저 구현한 뒤 목록에 추가합니다. 지원하지 않는 대회를 라이브로 표시하지 않습니다.
브랜드 벡터는 `worker/brand.js`, 페이지/반응형 스타일/클라이언트는 `worker/website.js`에 있습니다.
현재 설치 이름은 Kongboda Motorsports이며 공유 서비스 초대와 플러그인 연결이 별도로 필요합니다.

공동 개발 시작 및 배포 절차: [한국어 협업 안내](CONTRIBUTING_KO.md)

## 랩 시뮬레이터 속도 비교

`/simulation`의 실측 랩에서는 기존 실측 속도와 별도의 **모델 속도** 채널을 비교할 수 있습니다.
모델 속도는 같은 차량·조건·DRS 옵션으로 계산한 커널 출력이며, 실측이나 정확도 개선 결과가 아닙니다.
실측 속도는 옵션 변경으로 바뀌지 않습니다. 채널 숨김·공유 커서·텔레메트리 CSV에서도 두 채널을 구분합니다.
실측이 없는 조합이나 수동 조건에서는 기존 모델 속도 채널만 표시합니다.

개발 검증: 로컬 preview 실행 후 `node scripts/verify-speed-provenance-browser.mjs http://127.0.0.1:5178`.
현재 Production의 스크립트와 수정본을 동일한 로컬 입력에서 비교하며, 운영 데이터에는 쓰지 않습니다.
This comparison separates recorded telemetry from model speed; it does not claim improved physical accuracy.

## Vercel + Firebase 이전

기존 ChatGPT Sites 운영 서비스는 DNS를 바꾸기 전까지 그대로 유지합니다. 새 경로는 Vercel Node 함수, Firebase Authentication, 서버 전용 Firestore 저장소로 구성하며 Firebase 웹 로그인을 ChatGPT MCP 인증으로 승격하지 않습니다. 현재 이전 상태, 사람이 해야 할 콘솔 설정, 전환 조건은 [Vercel + Firebase 이전 문서](docs/vercel-firebase-migration.md)를 따릅니다.

One authenticated MCP server with 65 tools (version 2.0.0), including a read-only MCP Apps live briefing card and account-scoped preference updates. FastF1 supplies live session timing through the owner's PC collector or authenticated free-cloud polling page; published F1 records come from FIA documents, championship standings and cited web search. FIA official documents provide authoritative regulations, technical submissions, PU usage, driver meeting notes, steward decisions and public ADUO announcements.

Live session requests go directly to `f1_live_snapshot`. Check session identity, freshness, topic timestamps, raw event order and race-control deletions before analysis. Missing, disconnected or stale feeds are reported explicitly. Live sessions have no telemetry-provider fallback. After a session, `f1_sessions`, `f1_laps` and `f1_lap_telemetry` read the TracingInsights archive first (free, not locked while another session is live) and OpenF1 when it has no data; OpenF1's free tier answers 401 to every request while an F1 session is live.

The FastF1 bridge supports raw lap/sector state, tyre stints, session status, weather, race-control messages and actual received car-data samples. Historical FastF1 reload provides verified post-session laps and telemetry when officially available. It does not expose fuel load or battery SOC and does not send unsolicited AI commentary. See `collector/README_KO.txt` for local setup; the existing collector download and snapshot format remain compatible.

FIA tools discover actual archive season/event URLs, list event documents and regulation versions, list one news index page, and extract official PDF/HTML content. No additional FIA key is required. PDF extraction returns numbered pages and approximate positioned cells (no OCR). Follow next_page/next_offset; cite original URL, publication date, document/version and page. Recalled documents default to excluded; versions are retained for applicability checks. ADUO private measurements and performance gains are never inferred from public summaries. News filtering is per page, not a comprehensive search; older announcements can be found through FIA-restricted web search and read with fia_read_document.

FIA retrieval permits only official FIA HTTPS hosts and checks redirects, response sizes and page limits. ChatGPT platform authentication remains required for data-bearing MCP calls.

Install pinned dependencies from package-lock.json, run node --test tests/*.test.mjs, then node scripts/build.mjs and node scripts/validate-artifact.mjs. esbuild bundles the serverless unpdf/PDF.js parser and worker into dist/server/index.js; .openai/hosting.json preserves the existing project. The legacy Sites workflow remains available until the Vercel preview is accepted and a separate production cutover is approved.

## Free cloud collection

Deploy collector/cloud.py and collector/collector.py with requirements.txt as a Python web service on Render Free. Build: pip install -r requirements.txt. Start: python cloud.py serve. Health path: /healthz. Set DATA_DIR=/tmp/fastf1, PYTHON_VERSION=3.12.14 and a random COLLECTOR_READ_KEY of at least 32 characters. The owner enters F1_USERNAME and F1_PASSWORD only in Render secrets. Existing F1 TV access is required; no additional subscription is purchased by this setup. Never commit secrets, token caches or timing files.

Set Site secrets FASTF1_CLOUD_URL (HTTPS origin) and FASTF1_CLOUD_KEY (matching read key). The updated collector automatically starts eligible sessions while its host is running (`AUTO_COLLECT=true`, the default). No browser lease is needed in this mode. Set `AUTO_COLLECT=false` only to retain the older 90-second page-lease mode; scheduled practice, qualifying, sprint qualifying/shootout, sprint and race windows collect. Windows open 5 minutes before the scheduled start; race windows close 4 hours after the start and other sessions after 3 hours. Finished, Finalised, Cancelled/Canceled or Aborted status stops the session without starting another live connection. Transient failures retry within a five-minute budget; authentication failures fail closed. Closing the page stops only lease-mode collection. `/stop` pauses collection persistently until `/poll` resumes it. A sleeping host cannot start itself at the scheduled time. Old sessions, disconnected flags and stale timestamps must never be reported as live. Render storage is ephemeral; the Site keeps the latest uploaded snapshot and a bounded last snapshot per session, not a durable full raw feed archive.

Use only the free web plan, no paid workers, cron jobs, databases or disks. Render bandwidth/build allowances still apply; an account without a payment method is suspended rather than charged when the applicable free allowance is exhausted. Check account billing settings before promising zero additional fees.

## Preserved best-lap sectors (1.6.0)

The collector now observes fresh ordered S1/S2/S3 completion patches and matches them to LastLapTime (sector sum within 3 ms). Initial snapshots, missing/out-of-order sectors, cross-segment candidates and mismatched sums are excluded. Each completed lap retains event timestamps and provenance. The published best lap is selected independently for Q1/Q2/Q3 or practice; this is not the sum of personal-best sectors.

The authenticated `f1_live_best_laps` tool returns actual best-lap sectors, matched tyre-stint data, status and coverage. Only `status=complete` is suitable for sector comparison. Deleted/unresolved/missing laps return null sectors. Fuel, SOC and corner telemetry remain unavailable.

A local atomic lap-archive.json checkpoint preserves completed observations across process reconnects. Render's filesystem is still ephemeral; the existing owner-private Site R2 session objects retain validated best-lap records across uploads and deploys when the browser polls or the live snapshot MCP tool synchronizes the configured collector. Current feed references and deletion messages are rechecked before retaining an old record. Previously unobserved sectors cannot be recovered retroactively. Stop/start or cold deployments may lose incomplete laps; do not claim uninterrupted capture.

Validation: Python unittest test_collector test_cloud test_lap_archive; Node --test tests/*.test.mjs; build and artifact validation. The downloadable Windows collector includes lap_archive.py.


## Collector updates and synchronization

Race support requires deploying the updated `collector/cloud.py` to the existing collector host as well as publishing the Site through the GitHub event pipeline. Sites publication alone does not update the separate Python service. Use the existing host’s linked GitHub deployment (root directory `collector`) or its existing deployment process; preserve credentials and data settings. The supervisor refreshes its schedule on startup. Confirm `supported_sessions` includes `Race` in the authenticated collector status, then confirm a matching Race SessionInfo and fresh timestamps before calling reception successful. `next_session` is the canonical upcoming-session field; `next_practice` remains a compatibility alias. Automatic collection is enabled by default on the updated Python host. `f1_live_snapshot` reads `/snapshot` and synchronizes validated data into Site storage without starting a page lease; sync failures and stale timestamps are reported. Unattended start requires an awake host: this code does not bypass free-host suspension or provision a paid plan. The collector keeps local snapshots/archives while running; Site synchronization happens on reads, not as a guaranteed continuous upload.


## WEC 종료 세션: Al Kamel 공식 결과

WEC 경기·연습·예선·하이퍼폴이 끝난 뒤에는 Al Kamel 공식 WEC 결과 아카이브를 사용합니다. F1은 FastF1·FIA 경로를 쓰고, 부족한 사후 기록은 출처를 밝힌 웹 검색으로 보완합니다.

1. wec_list_archive로 공개 시즌 ID를 확인하고 season_id로 이벤트의 정확한 이름을 조회합니다.
2. wec_list_documents에 시즌 ID와 이벤트를 지정합니다. session, query, format 필터와 next_offset을 사용해 Classification, Analysis, PitStops, Weather, TrackLimits와 포인트 자료 중 필요한 파일을 찾습니다.
3. wec_read_document로 발견한 CSV/PDF를 읽습니다. CSV는 car_number, driver, category 필터와 행 페이지, PDF는 start_page/page_count를 지원합니다. 차량 번호와 원문 열은 문자열로 보존합니다.

공식 공개 인덱스는 https://files.alkamelcloud.com/wec/manifests/results.json 이며 https://fiawec.alkamelsystems.com 의 새 사이트가 사용하는 공개 매니페스트입니다. URL/시즌/세션 경로를 추측하지 않습니다. 공식 출처 URL, 파일 수정 시각, 조회 시각을 반환하고 중간 Hour N 자료와 최종/잠정 결과를 구별합니다. 최종 여부는 원문에서 확인합니다. 미공개 타이어/텔레메트리/페널티 원인을 추정 데이터로 채우지 않습니다. 인증·유료 접근이 필요하면 이를 알리고 우회하지 않습니다. 이 도구는 종료 세션 자료이며 라이브 데이터가 아닙니다.


## Persistent research evidence (1.8.0)

The live snapshot now carries cited, conditional interpretation checklists from ten reviewed, commercially reusable article summaries. research_lookup exposes source, license and application limits; pending sources remain ineligible. research_pit_scenario implements a documented linear tyre-loss comparison with explicit assumptions, not a trained or validated race predictor. See [research evidence and access queue](knowledge/README.md). No raw paper PDFs, private datasets or model weights are bundled.
