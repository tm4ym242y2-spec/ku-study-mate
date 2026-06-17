// KU Study Mate - Core Application Logic

// Application State
let state = {
  studies: [],
  profile: {},
  tasks: [],
  courses: []
};

// Category Mapping helper
const COURSE_CATEGORIES = {
  "CS/IT": ["자료구조", "알고리즘 설계", "파이썬 프로그래밍 기초", "웹프로그래밍"],
  "인문/교양": ["정의와 진리 II", "한국사", "학술영어"],
  "경영/경제": ["경영학원론", "경제학원론", "재무관리"],
  "자연과학": ["일반화학"]
};

function getCourseCategory(courseName) {
  for (const [category, courses] of Object.entries(COURSE_CATEGORIES)) {
    if (courses.includes(courseName)) {
      return category;
    }
  }
  return "기타/일반";
}

// 1. Storage & State Management
function loadState() {
  state.studies = JSON.parse(localStorage.getItem("ku_studies")) || [];
  state.profile = JSON.parse(localStorage.getItem("ku_profile")) || {};
  state.tasks = JSON.parse(localStorage.getItem("ku_tasks")) || [];
  
  // Initialize courses list from default courses and studies
  const storedCourses = JSON.parse(localStorage.getItem("ku_courses"));
  if (storedCourses) {
    state.courses = storedCourses;
  } else {
    state.courses = DEFAULT_COURSES;
    saveCoursesState();
  }
}

function saveStudiesState() {
  localStorage.setItem("ku_studies", JSON.stringify(state.studies));
}

function saveProfileState() {
  localStorage.setItem("ku_profile", JSON.stringify(state.profile));
}

function saveTasksState() {
  localStorage.setItem("ku_tasks", JSON.stringify(state.tasks));
}

function saveCoursesState() {
  localStorage.setItem("ku_courses", JSON.stringify(state.courses));
}

// 2. Navigation & Routing
function initRouter() {
  const handleRoute = () => {
    const hash = window.location.hash || "#home";
    const targetView = hash.replace("#", "");
    
    // Hide all view sections
    document.querySelectorAll(".view-section").forEach(section => {
      section.classList.remove("active");
    });
    
    // Show active view section
    const activeSection = document.getElementById(`${targetView}-view`);
    if (activeSection) {
      activeSection.classList.add("active");
    } else {
      document.getElementById("home-view").classList.add("active");
    }
    
    // Sync Navigation menu item highlights
    document.querySelectorAll(".nav-item").forEach(item => {
      if (item.getAttribute("data-target") === targetView) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Collapse mobile menu on navigation
    document.getElementById("nav-menu").classList.remove("active");
    
    // Perform view-specific renders
    renderView(targetView);
    window.scrollTo(0, 0);
  };

  window.addEventListener("hashchange", handleRoute);
  // Initial routing
  handleRoute();

  // Setup navigation shortcuts
  document.querySelectorAll(".nav-shortcut").forEach(elem => {
    elem.addEventListener("click", (e) => {
      e.preventDefault();
      const target = elem.getAttribute("data-target");
      window.location.hash = `#${target}`;
    });
  });
}

function renderView(viewName) {
  loadState(); // Ensure we have the latest state before rendering
  
  switch(viewName) {
    case "home":
      renderHomeView();
      break;
    case "search":
      renderSearchView();
      break;
    case "create":
      renderCreateView();
      break;
    case "mypage":
      renderMyPageView();
      break;
    default:
      renderHomeView();
  }
}

// 3. Render Helpers
function createStudyCardHTML(study, isJoinedView = false) {
  const isUserJoined = study.members.includes(state.profile.name);
  const currentMembersCount = study.members.length;
  const isFull = currentMembersCount >= study.limit;
  
  let btnClass = "";
  let btnText = "";
  
  if (isUserJoined) {
    btnClass = "joined";
    btnText = '<i class="fa-solid fa-circle-check"></i> 참여 중 (탈퇴)';
  } else if (isFull) {
    btnClass = "disabled";
    btnText = '<i class="fa-solid fa-ban"></i> 모집 마감';
  } else {
    btnClass = "recruiting";
    btnText = '<i class="fa-solid fa-user-plus"></i> 참여 신청';
  }

  const tagHTML = study.tags.map(tag => `<span class="tag">#${tag}</span>`).join("");
  const fillPercentage = Math.min((currentMembersCount / study.limit) * 100, 100);

  return `
    <div class="study-card" data-id="${study.id}">
      <div class="card-top">
        <span class="course-badge">${study.course}</span>
        <span class="status-badge ${study.recruiting && !isFull ? 'recruiting' : 'full'}">
          ${study.recruiting && !isFull ? '모집 중' : '모집 마감'}
        </span>
      </div>
      <h3 class="card-title">${study.title}</h3>
      <p class="card-desc">${study.description}</p>
      
      <div class="card-tags">
        ${tagHTML}
      </div>

      <div class="card-details">
        <div class="detail-item">
          <i class="fa-solid fa-user-tie"></i>
          <span>방장: ${study.leaderName} (${study.leaderMajor})</span>
        </div>
        <div class="detail-item">
          <i class="fa-solid fa-clock"></i>
          <span>${study.schedule}</span>
        </div>
        <div class="detail-item">
          <i class="fa-solid fa-location-dot"></i>
          <span>${study.location}</span>
        </div>
        
        <div class="member-bar-container">
          <i class="fa-solid fa-users"></i>
          <span style="font-weight: 600;">인원: ${currentMembersCount} / ${study.limit}명</span>
          <div class="member-bar">
            <div class="member-bar-fill" style="width: ${fillPercentage}%"></div>
          </div>
        </div>
      </div>

      <div class="card-action">
        <button class="join-btn ${btnClass}" onclick="handleJoinToggle('${study.id}')" ${isFull && !isUserJoined ? 'disabled' : ''}>
          ${btnText}
        </button>
      </div>
    </div>
  `;
}

// Home View
function renderHomeView() {
  // Update stats
  const joinedCount = state.studies.filter(s => s.members.includes(state.profile.name)).length;
  document.getElementById("stat-total-studies").innerText = state.studies.length;
  document.getElementById("stat-active-courses").innerText = state.courses.length;
  document.getElementById("stat-user-studies").innerText = joinedCount;

  // Populated featured studies (top 3 recruiting studies)
  const featuredContainer = document.getElementById("home-featured-studies");
  const recruitingStudies = state.studies
    .filter(s => s.recruiting && s.members.length < s.limit)
    .slice(0, 3);

  if (recruitingStudies.length === 0) {
    featuredContainer.innerHTML = `<div class="no-results" style="grid-column: 1/-1;">현재 모집 중인 스터디가 없습니다. 직접 개설해보세요!</div>`;
  } else {
    featuredContainer.innerHTML = recruitingStudies.map(study => createStudyCardHTML(study)).join("");
  }
}

// Search & List View
let activeFilters = {
  query: "",
  category: "all",
  tag: "",
  recruitingOnly: false,
  sortBy: "newest"
};

function renderSearchView() {
  // Render Categories in Sidebar with counts
  const categoryContainer = document.getElementById("filter-category-list");
  const counts = { all: state.studies.length };
  
  // Calculate counts for categories
  state.studies.forEach(s => {
    const cat = getCourseCategory(s.course);
    counts[cat] = (counts[cat] || 0) + 1;
  });

  const categories = ["CS/IT", "인문/교양", "경영/경제", "자연과학", "기타/일반"];
  let categoryHTML = `
    <button class="category-item ${activeFilters.category === 'all' ? 'active' : ''}" onclick="setCategoryFilter('all')">
      <span>전체</span>
      <span class="category-count">${counts.all}</span>
    </button>
  `;

  categories.forEach(cat => {
    const count = counts[cat] || 0;
    categoryHTML += `
      <button class="category-item ${activeFilters.category === cat ? 'active' : ''}" onclick="setCategoryFilter('${cat}')">
        <span>${cat}</span>
        <span class="category-count">${count}</span>
      </button>
    `;
  });
  categoryContainer.innerHTML = categoryHTML;

  // Render Popular Tags cloud
  const tagCloudContainer = document.getElementById("filter-tag-cloud");
  const tagCounts = {};
  state.studies.forEach(s => {
    s.tags.forEach(t => {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    });
  });

  // Get top 8 tags sorted by frequency
  const sortedTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(entry => entry[0]);

  let tagHTML = sortedTags.map(tag => `
    <button class="tag-filter-btn ${activeFilters.tag === tag ? 'active' : ''}" onclick="setTagFilter('${tag}')">
      #${tag} (${tagCounts[tag]})
    </button>
  `).join("");
  
  if (activeFilters.tag) {
    tagHTML = `
      <button class="tag-filter-btn active" onclick="setTagFilter('')">
        <i class="fa-solid fa-xmark"></i> #${activeFilters.tag} 해제
      </button>
    ` + tagHTML;
  }
  tagCloudContainer.innerHTML = tagHTML || `<span style="font-size: 0.8rem; color: var(--text-muted);">등록된 태그가 없습니다.</span>`;

  // Render results
  filterAndSortStudies();
}

function setCategoryFilter(category) {
  activeFilters.category = category;
  renderSearchView();
}

function setTagFilter(tag) {
  activeFilters.tag = tag;
  renderSearchView();
}

function filterAndSortStudies() {
  const grid = document.getElementById("search-results-grid");
  const noResults = document.getElementById("search-no-results");
  
  let filtered = state.studies.filter(study => {
    // 1. Search query filter (course name, study title, leaderName)
    const q = activeFilters.query.toLowerCase();
    const matchesQuery = !q || 
      study.course.toLowerCase().includes(q) || 
      study.title.toLowerCase().includes(q) ||
      study.leaderName.toLowerCase().includes(q) ||
      study.tags.some(t => t.toLowerCase().includes(q));

    // 2. Category filter
    const matchesCategory = activeFilters.category === "all" || 
      getCourseCategory(study.course) === activeFilters.category;

    // 3. Tag filter
    const matchesTag = !activeFilters.tag || study.tags.includes(activeFilters.tag);

    // 4. Recruiting status filter
    const isFull = study.members.length >= study.limit;
    const matchesRecruiting = !activeFilters.recruitingOnly || (study.recruiting && !isFull);

    return matchesQuery && matchesCategory && matchesTag && matchesRecruiting;
  });

  // Sort results
  if (activeFilters.sortBy === "newest") {
    // Newest created first (studies might not have timestamps, we sort by id or createdDate if available)
    filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  } else if (activeFilters.sortBy === "name") {
    filtered.sort((a, b) => a.course.localeCompare(b.course, 'ko'));
  } else if (activeFilters.sortBy === "members") {
    // Sort by limit size or occupancy percentage
    filtered.sort((a, b) => b.limit - a.limit);
  }

  // Update counts
  document.getElementById("results-count-num").innerText = filtered.length;

  if (filtered.length === 0) {
    grid.innerHTML = "";
    noResults.style.display = "block";
  } else {
    noResults.style.display = "none";
    grid.innerHTML = filtered.map(study => createStudyCardHTML(study)).join("");
  }
}

// Create Study View
function renderCreateView() {
  const courseSelect = document.getElementById("form-course");
  
  // Re-populate standard courses dropdown (excluding custom option which is hardcoded)
  let optionsHTML = '<option value="" disabled selected>교과목을 선택하세요 (목록에 없으면 \'직접 입력\' 선택)</option>';
  state.courses.forEach(course => {
    optionsHTML += `<option value="${course}">${course}</option>`;
  });
  optionsHTML += '<option value="custom">직접 입력...</option>';
  courseSelect.innerHTML = optionsHTML;
}

// My Page View
function renderMyPageView() {
  // 1. Render Profile info
  document.getElementById("profile-name").innerText = state.profile.name;
  document.getElementById("profile-major").innerText = state.profile.major;
  document.getElementById("profile-student-id").innerText = state.profile.studentId;
  document.getElementById("profile-email").innerText = state.profile.email;
  document.getElementById("profile-bio-text").innerText = state.profile.bio;
  document.getElementById("profile-bio-input").value = state.profile.bio;

  // 2. Render Joined Studies list
  const joinedGrid = document.getElementById("mypage-joined-grid");
  const userJoinedStudies = state.studies.filter(s => s.members.includes(state.profile.name));
  document.getElementById("mypage-joined-count").innerText = userJoinedStudies.length;

  if (userJoinedStudies.length === 0) {
    joinedGrid.innerHTML = `
      <div class="no-results" style="grid-column: 1/-1; padding: 2rem;">
        참여 중인 스터디가 없습니다. 스터디를 신청해보세요!
      </div>`;
  } else {
    joinedGrid.innerHTML = userJoinedStudies.map(study => createStudyCardHTML(study, true)).join("");
  }

  // 3. Render Tasks checklist
  renderTaskList();

  // Populate task form course select
  const taskCourseSelect = document.getElementById("task-new-course");
  let courseOpts = '<option value="" disabled selected>연관 교과목</option>';
  
  // User's joined courses
  const joinedCourses = [...new Set(userJoinedStudies.map(s => s.course))];
  joinedCourses.forEach(c => {
    courseOpts += `<option value="${c}">${c}</option>`;
  });
  courseOpts += '<option value="기타/개인">기타/개인</option>';
  taskCourseSelect.innerHTML = courseOpts;
}

function renderTaskList() {
  const taskListContainer = document.getElementById("mypage-task-list");
  
  // Sort tasks: pending first, then sort by due date. Completed ones go to the bottom.
  const sortedTasks = [...state.tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  document.getElementById("mypage-task-count").innerText = state.tasks.filter(t => !t.completed).length;

  if (sortedTasks.length === 0) {
    taskListContainer.innerHTML = `<div class="no-results" style="padding: 2rem;">등록된 학업/과제 일정이 없습니다.</div>`;
    return;
  }

  const today = new Date();
  today.setHours(0,0,0,0);

  taskListContainer.innerHTML = sortedTasks.map(task => {
    const isCompleted = task.completed;
    
    // Calculate relative date badge
    const dueDate = new Date(task.dueDate);
    dueDate.setHours(0,0,0,0);
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let dueBadgeClass = "safe";
    let dueBadgeText = "";
    
    if (isCompleted) {
      dueBadgeClass = "completed";
      dueBadgeText = "완료";
    } else if (diffDays < 0) {
      dueBadgeClass = "danger";
      dueBadgeText = `마감 지남 (D+${Math.abs(diffDays)})`;
    } else if (diffDays === 0) {
      dueBadgeClass = "danger";
      dueBadgeText = "D-Day";
    } else if (diffDays <= 3) {
      dueBadgeClass = "danger";
      dueBadgeText = `D-${diffDays}`;
    } else if (diffDays <= 7) {
      dueBadgeClass = "warning";
      dueBadgeText = `D-${diffDays}`;
    } else {
      dueBadgeClass = "safe";
      dueBadgeText = `D-${diffDays}`;
    }

    return `
      <div class="task-item">
        <div class="task-item-left">
          <button class="task-checkbox-btn ${isCompleted ? 'completed' : ''}" onclick="toggleTaskCompletion('${task.id}')">
            ${isCompleted ? '<i class="fa-solid fa-check"></i>' : ''}
          </button>
          <div class="task-text-container">
            <span class="task-title ${isCompleted ? 'completed' : ''}">${task.title}</span>
            <span class="task-sub">${task.course} | 기한: ${task.dueDate}</span>
          </div>
        </div>
        <div class="task-item-right">
          <span class="task-due-badge ${dueBadgeClass}">${dueBadgeText}</span>
          <button class="task-delete-btn" onclick="deleteTask('${task.id}')" title="삭제">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;
  }).join("");
}

// 4. Action Handlers (Global scope functions for inline events)
window.handleJoinToggle = function(studyId) {
  loadState();
  const study = state.studies.find(s => s.id === studyId);
  if (!study) return;

  const userIndex = study.members.indexOf(state.profile.name);
  const isJoined = userIndex > -1;

  if (isJoined) {
    // Leave study
    study.members.splice(userIndex, 1);
    
    // Automatically flag as recruiting if it was full but now has space
    if (study.members.length < study.limit) {
      study.recruiting = true;
    }
    
    // Remove related task automatically if desired, or just notify
    showToast(`"${study.course}" 스터디에서 탈퇴했습니다.`, "info");
  } else {
    // Join study
    if (study.members.length >= study.limit) {
      showToast("스터디 모집 정원이 가득 찼습니다.", "danger");
      return;
    }
    study.members.push(state.profile.name);
    showToast(`"${study.course}" 스터디에 참여 신청이 완료되었습니다! 🐯`, "success");
  }

  saveStudiesState();
  
  // Re-render current view to show updates
  const hash = window.location.hash || "#home";
  const targetView = hash.replace("#", "");
  renderView(targetView);
};

window.toggleTaskCompletion = function(taskId) {
  loadState();
  const task = state.tasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    saveTasksState();
    renderTaskList();
    
    // update My Page joined count badge just in case
    document.getElementById("mypage-task-count").innerText = state.tasks.filter(t => !t.completed).length;
    showToast(task.completed ? "일정을 완료로 표시했습니다. 수고하셨습니다! 👍" : "일정을 진행 중으로 변경했습니다.", "success");
  }
};

window.deleteTask = function(taskId) {
  loadState();
  const taskIndex = state.tasks.findIndex(t => t.id === taskId);
  if (taskIndex > -1) {
    const taskTitle = state.tasks[taskIndex].title;
    state.tasks.splice(taskIndex, 1);
    saveTasksState();
    renderTaskList();
    showToast(`"${taskTitle}" 일정을 삭제했습니다.`, "info");
  }
};

// Toast Notifications helper
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  
  let icon = '<i class="fa-solid fa-info-circle"></i>';
  if (type === "success") icon = '<i class="fa-solid fa-circle-check" style="color: var(--success);"></i>';
  if (type === "danger") icon = '<i class="fa-solid fa-circle-exclamation" style="color: var(--danger);"></i>';
  
  toast.innerHTML = `${icon} <span>${message}</span>`;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(-10px)";
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

// 5. Initialize Page Listeners
document.addEventListener("DOMContentLoaded", () => {
  // Load State
  loadState();
  
  // Routing
  initRouter();
  
  // Mobile menu toggle
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const navMenu = document.getElementById("nav-menu");
  
  mobileMenuBtn.addEventListener("click", () => {
    navMenu.classList.toggle("active");
  });

  // Close mobile menu when clicking outside
  document.addEventListener("click", (e) => {
    if (!navMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
      navMenu.classList.remove("active");
    }
  });

  // Hero Search input
  const heroSearchInput = document.getElementById("hero-search-input");
  const heroSearchBtn = document.getElementById("hero-search-btn");
  
  const executeHeroSearch = () => {
    const query = heroSearchInput.value.trim();
    activeFilters.query = query;
    // Set query in sidebar search input as well
    document.getElementById("filter-search-input").value = query;
    window.location.hash = "#search";
  };
  
  heroSearchBtn.addEventListener("click", executeHeroSearch);
  heroSearchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") executeHeroSearch();
  });

  // Sidebar Filters Listeners
  const filterSearchInput = document.getElementById("filter-search-input");
  filterSearchInput.addEventListener("input", (e) => {
    activeFilters.query = e.target.value.trim();
    filterAndSortStudies();
  });

  const recruitingCheckbox = document.getElementById("filter-recruiting-only");
  recruitingCheckbox.addEventListener("change", (e) => {
    activeFilters.recruitingOnly = e.target.checked;
    filterAndSortStudies();
  });

  const sortSelect = document.getElementById("results-sort-select");
  sortSelect.addEventListener("change", (e) => {
    activeFilters.sortBy = e.target.value;
    filterAndSortStudies();
  });

  // Create Form Listeners
  const courseSelect = document.getElementById("form-course");
  const customCourseInput = document.getElementById("form-course-custom");
  
  courseSelect.addEventListener("change", (e) => {
    if (e.target.value === "custom") {
      customCourseInput.style.display = "block";
      customCourseInput.required = true;
    } else {
      customCourseInput.style.display = "none";
      customCourseInput.required = false;
    }
  });

  const createForm = document.getElementById("create-study-form");
  createForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    let courseName = courseSelect.value;
    if (courseName === "custom") {
      courseName = customCourseInput.value.trim();
      if (!courseName) return;
      
      // Add new course to state courses list if it doesn't exist yet
      if (!state.courses.includes(courseName)) {
        state.courses.push(courseName);
        saveCoursesState();
      }
    }

    const title = document.getElementById("form-title").value.trim();
    const description = document.getElementById("form-desc").value.trim();
    const limit = parseInt(document.getElementById("form-limit").value);
    const location = document.getElementById("form-location").value;
    const schedule = document.getElementById("form-schedule").value.trim();
    
    // Parse tags
    const tagsVal = document.getElementById("form-tags").value.trim();
    const tags = tagsVal 
      ? tagsVal.split(",").map(t => t.trim()).filter(t => t.length > 0).slice(0, 4)
      : ["스터디"];

    const newStudy = {
      id: "study-" + Date.now(),
      course: courseName,
      title: title,
      leaderName: state.profile.name,
      leaderMajor: state.profile.major,
      description: description,
      limit: limit,
      members: [state.profile.name], // Creator automatically joins
      location: location,
      schedule: schedule,
      tags: tags,
      recruiting: true,
      createdAt: new Date().toISOString()
    };

    state.studies.unshift(newStudy); // Add to beginning
    saveStudiesState();

    showToast(`"${courseName}" 스터디 모집이 성공적으로 등록되었습니다! 🐯`, "success");
    
    // Reset Form
    createForm.reset();
    customCourseInput.style.display = "none";
    
    // Redirect to Search List
    window.location.hash = "#search";
  });

  // Profile Edit Bio Listeners
  const bioEditBtn = document.getElementById("profile-bio-edit-btn");
  const bioText = document.getElementById("profile-bio-text");
  const bioEditArea = document.getElementById("profile-bio-edit-area");
  const bioInput = document.getElementById("profile-bio-input");
  const bioCancelBtn = document.getElementById("profile-bio-cancel-btn");
  const bioSaveBtn = document.getElementById("profile-bio-save-btn");

  bioEditBtn.addEventListener("click", () => {
    bioText.style.display = "none";
    bioEditArea.style.display = "block";
    bioInput.value = state.profile.bio;
    bioInput.focus();
  });

  bioCancelBtn.addEventListener("click", () => {
    bioText.style.display = "block";
    bioEditArea.style.display = "none";
  });

  bioSaveBtn.addEventListener("click", () => {
    const newBio = bioInput.value.trim();
    if (newBio) {
      state.profile.bio = newBio;
      saveProfileState();
      bioText.innerText = newBio;
      showToast("자기소개가 수정되었습니다.", "success");
    }
    bioText.style.display = "block";
    bioEditArea.style.display = "none";
  });

  // Task Add Form listener
  const taskAddForm = document.getElementById("mypage-task-add-form");
  taskAddForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const title = document.getElementById("task-new-title").value.trim();
    const course = document.getElementById("task-new-course").value;
    const dueDate = document.getElementById("task-new-due").value;

    const newTask = {
      id: "task-" + Date.now(),
      title: title,
      course: course,
      dueDate: dueDate,
      completed: false
    };

    state.tasks.push(newTask);
    saveTasksState();
    
    renderTaskList();
    
    // Reset form
    taskAddForm.reset();
    showToast(`새로운 일정 "${title}"이 등록되었습니다.`, "success");
  });

  // Dark Mode Theme toggle listener
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const currentTheme = localStorage.getItem("ku_theme") || "light";
  
  // Apply current theme on load
  document.documentElement.setAttribute("data-theme", currentTheme);
  updateThemeIcon(currentTheme);

  themeToggleBtn.addEventListener("click", () => {
    const activeTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = activeTheme === "dark" ? "light" : "dark";
    
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("ku_theme", newTheme);
    updateThemeIcon(newTheme);
    showToast(`${newTheme === 'dark' ? '다크 모드' : '라이트 모드'}가 적용되었습니다.`, "success");
  });

  function updateThemeIcon(theme) {
    themeToggleBtn.innerHTML = theme === "dark" 
      ? '<i class="fa-solid fa-sun"></i>' 
      : '<i class="fa-solid fa-moon"></i>';
  }
});
