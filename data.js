// KU Study Mate - Default Seed Data

const DEFAULT_COURSES = [
  "자료구조",
  "알고리즘 설계",
  "정의와 진리 II",
  "파이썬 프로그래밍 기초",
  "경영학원론",
  "경제학원론",
  "학술영어",
  "한국사",
  "일반화학"
];

const DEFAULT_STUDIES = [
  {
    id: "study-1",
    course: "자료구조",
    title: "자료구조 과제 및 중간고사 대비 스터디 💻",
    leaderName: "이민우",
    leaderMajor: "컴퓨터학과",
    description: "자료구조 과제 같이 풀고 중간고사 기출문제 위주로 스터디하실 분들 모집합니다! 기본 개념 이해가 부족해도 함께 채워나가면 좋겠습니다. 주 1회 오프라인으로 모입니다.",
    limit: 5,
    members: ["이민우", "박지현", "정태양"], // 3 members
    location: "하나스퀘어 지하 스터디룸",
    schedule: "매주 목요일 18:00 - 20:00",
    tags: ["CS", "자료구조", "중간고사"],
    recruiting: true,
    createdAt: "2026-06-15T10:00:00Z"
  },
  {
    id: "study-2",
    course: "경제학원론",
    title: "맨큐의 경제학 원서 읽기 및 연습문제 풀이 📈",
    leaderName: "정다은",
    leaderMajor: "경영학과",
    description: "맨큐의 경제학 단원별 연습문제를 미리 풀고 와서 모르는 부분 질문하고 개념 정리하는 스터디입니다. 비전공자도 대환영입니다! 편하게 지원해주세요.",
    limit: 4,
    members: ["정다은", "김호열"], // 2 members
    location: "중앙도서관 3층 협업공간",
    schedule: "매주 화요일 15:00 - 17:00",
    tags: ["경제", "맨큐", "경영"],
    recruiting: true,
    createdAt: "2026-06-16T14:30:00Z"
  },
  {
    id: "study-3",
    course: "정의와 진리 II",
    title: "정진 II 토론 및 에세이 피드백 스터디 ✍️",
    leaderName: "최수아",
    leaderMajor: "정치외교학과",
    description: "매주 지정된 고전을 읽고 논제에 대해 자유롭게 토론한 뒤, 에세이 초안을 서로 크로스 체크해 주는 실용적인 스터디입니다. 글쓰기 역량을 높여봐요!",
    limit: 6,
    members: ["최수아", "박민준", "김유진", "이지훈", "김고대"], // 5 members (including the user)
    location: "백주년기념삼성관 2층 C-Lounge",
    schedule: "매주 수요일 19:00 - 21:00",
    tags: ["정진", "토론", "에세이"],
    recruiting: true,
    createdAt: "2026-06-14T09:15:00Z"
  },
  {
    id: "study-4",
    course: "파이썬 프로그래밍 기초",
    title: "파이썬 코딩 왕초보 탈출 스터디 🐍",
    leaderName: "윤성현",
    leaderMajor: "미디어학부",
    description: "파이썬 기초 문법부터 실습 문제 해결까지 완벽 정복을 목표로 합니다. 코딩에 두려움이 있는 문과생분들 눈높이에 맞춰 차근차근 진행합니다.",
    limit: 4,
    members: ["윤성현", "조수빈", "한재희", "임동혁"], // 4 members (Full)
    location: "온라인 (Zoom / Discord)",
    schedule: "매주 토요일 14:00 - 16:00",
    tags: ["코딩", "파이썬", "초보탈출"],
    recruiting: false,
    createdAt: "2026-06-12T11:00:00Z"
  },
  {
    id: "study-5",
    course: "알고리즘 설계",
    title: "백준 실버~골드 단계별 격파 스터디 🚀",
    leaderName: "박태준",
    leaderMajor: "산업경영공학과",
    description: "매주 백준 온라인 저지에서 특정 알고리즘 분류(DFS/BFS, 그리디, DP 등) 문제를 4개씩 풀고, 코드 리뷰를 하는 스터디입니다. C++ 이나 Python 사용합니다.",
    limit: 6,
    members: ["박태준", "서현우", "송은지"], // 3 members
    location: "우정정보관 스터디실",
    schedule: "매주 금요일 16:00 - 18:00",
    tags: ["알고리즘", "백준", "코테"],
    recruiting: true,
    createdAt: "2026-06-17T08:00:00Z"
  }
];

const DEFAULT_PROFILE = {
  name: "김고대",
  studentId: "2024130456",
  major: "컴퓨터학과",
  email: "korea_tiger@korea.ac.kr",
  bio: "코딩 공부와 웹 개발에 관심이 많은 고대 호랑이입니다! 🐯 자료구조랑 알고리즘 같이 공부할 분 환영해요.",
  avatar: "🐯" // Using Tiger Emoji as the profile mascot
};

const DEFAULT_TASKS = [
  {
    id: "task-1",
    title: "자료구조 Graph 과제 제출",
    course: "자료구조",
    dueDate: "2026-06-20",
    completed: false
  },
  {
    id: "task-2",
    title: "정의와 진리 에세이 초안 작성",
    course: "정의와 진리 II",
    dueDate: "2026-06-22",
    completed: false
  },
  {
    id: "task-3",
    title: "경영학원론 사례 분석 읽어오기",
    course: "경영학원론",
    dueDate: "2026-06-24",
    completed: true
  }
];

// Helper to check and initialize local storage
function initializeStorage() {
  if (!localStorage.getItem("ku_study_initialized")) {
    localStorage.setItem("ku_studies", JSON.stringify(DEFAULT_STUDIES));
    localStorage.setItem("ku_profile", JSON.stringify(DEFAULT_PROFILE));
    localStorage.setItem("ku_tasks", JSON.stringify(DEFAULT_TASKS));
    localStorage.setItem("ku_study_initialized", "true");
  }
}

// Call initialization
initializeStorage();
