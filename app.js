const STORAGE_KEY = 'patakazi-demo-state-v1';
const CURRENT_USER_KEY = 'patakazi-current-user';

function createDefaultState() {
  return {
    users: [
      { id: 1, name: 'Amina Njeri', role: 'seeker', email: 'amina@patakazi.co', password: 'demo123', phone: '+254712345678', location: 'Nairobi', education: 'Diploma in ICT', experience: '2 years', skills: ['HTML', 'CSS', 'JavaScript', 'PHP'], bio: 'Frontend-focused youth developer building small business websites.', avatar: 'AN' },
      { id: 2, name: 'Daniel Otieno', role: 'seeker', email: 'daniel@patakazi.co', password: 'demo123', phone: '+254723456789', location: 'Mombasa', education: 'Certificate in Digital Marketing', experience: '1 year', skills: ['SEO', 'Content', 'Excel', 'Data Entry'], bio: 'Community sales and digital support specialist.', avatar: 'DO' },
      { id: 3, name: 'Miriam Wambui', role: 'employer', email: 'miriam@mlabs.co', password: 'demo123', phone: '+254734567890', location: 'Nairobi', company: 'M-Kazi Labs', companyDescription: 'Training and staffing agency for youth digital talent.', companySize: '11-50', skills: ['Web Development', 'Training'], avatar: 'MW' },
      { id: 4, name: 'Kiprotich Langat', role: 'admin', email: 'kiprotich@patakazi.co', password: 'demo123', phone: '+254745678901', location: 'Nakuru', avatar: 'KL' }
    ],
    jobs: [
      { id: 101, title: 'Junior Web Developer', company: 'M-Kazi Labs', location: 'Nairobi', salary: 'KSh 120,000 - 180,000', type: 'Full-time', requiredSkills: ['HTML', 'CSS', 'JavaScript'], description: 'Build modern landing pages and dashboards for SMEs.', posted: '2026-07-20', status: 'approved', employerId: 3 },
      { id: 102, title: 'Customer Support Analyst', company: 'Sasa Tech', location: 'Kisumu', salary: 'KSh 90,000 - 130,000', type: 'Remote', requiredSkills: ['Excel', 'Communication', 'Data Entry'], description: 'Support clients and manage onboarding workflows.', posted: '2026-07-22', status: 'pending', employerId: 3 },
      { id: 103, title: 'Digital Marketing Assistant', company: 'M-Kazi Labs', location: 'Nairobi', salary: 'KSh 80,000 - 120,000', type: 'Contract', requiredSkills: ['SEO', 'Content', 'Social Media'], description: 'Create digital campaigns and social media assets.', posted: '2026-07-23', status: 'approved', employerId: 3 }
    ],
    applications: [
      { id: 201, jobId: 101, seekerId: 1, status: 'Shortlisted', appliedAt: '2026-07-24', coverLetter: 'I can build responsive pages and enjoy working with small businesses.' },
      { id: 202, jobId: 103, seekerId: 2, status: 'Pending', appliedAt: '2026-07-24', coverLetter: 'I can support content and CRM tasks for a growing startup.' }
    ],
    activity: [
      { id: 301, text: 'Amina Njeri applied to Junior Web Developer.', time: '2 hrs ago' },
      { id: 302, text: 'M-Kazi Labs posted 3 new vacancies.', time: '5 hrs ago' }
    ]
  };
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = createDefaultState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    return JSON.parse(raw);
  } catch {
    const seeded = createDefaultState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getCurrentUser() {
  const userId = localStorage.getItem(CURRENT_USER_KEY);
  if (!userId) return null;
  const state = loadState();
  return state.users.find(user => user.id === Number(userId)) || null;
}

function setCurrentUser(userId) {
  localStorage.setItem(CURRENT_USER_KEY, String(userId));
}

function clearCurrentUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

function requireAuth(allowedRoles = []) {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

function computeMatchPercentage(seekerSkills = [], jobSkills = []) {
  if (!jobSkills.length) return 0;
  const overlap = jobSkills.filter(skill => seekerSkills.includes(skill)).length;
  return Math.round((overlap / jobSkills.length) * 100);
}

function renderNav(user) {
  const links = document.querySelector('.nav-links');
  if (!links) return;
  let content = '<a href="Website.html">Home</a><a href="jobs.html">Open Roles</a>';
  if (!user) {
    content += '<a href="register.html">Register</a><a href="login.html">Login</a>';
  } else {
    if (user.role === 'seeker') {
      content += '<a href="seeker-dashboard.html">My Dashboard</a><a href="applications.html">Applications</a><a href="profile.html">Profile</a>';
    } else if (user.role === 'employer') {
      content += '<a href="employer-dashboard.html">Employer Dashboard</a><a href="profile.html">Company Profile</a>';
    } else if (user.role === 'admin') {
      content += '<a href="admin-dashboard.html">Admin Console</a>';
    }
    content += '<a href="#" onclick="logout(); return false;">Logout</a>';
  }
  links.innerHTML = content;
}

function logout() {
  clearCurrentUser();
  window.location.href = 'login.html';
}

function setupPage() {
  const user = getCurrentUser();
  renderNav(user);
  const page = document.body.dataset.page || 'home';
  if (page === 'login') {
    const form = document.getElementById('loginForm');
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const state = loadState();
        const found = state.users.find(entry => entry.email === email && entry.password === password);
        const msg = document.getElementById('loginMessage');
        if (!found) {
          msg.textContent = 'No matching account found. Try amina@patakazi.co / demo123.';
          return;
        }
        setCurrentUser(found.id);
        msg.textContent = 'Signing you in...';
        const routes = { seeker: 'seeker-dashboard.html', employer: 'employer-dashboard.html', admin: 'admin-dashboard.html' };
        window.location.href = routes[found.role] || 'Website.html';
      });
    }
  }

  if (page === 'register') {
    const form = document.getElementById('registerForm');
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const state = loadState();
        const payload = {
          id: Date.now(),
          name: document.getElementById('name').value.trim(),
          email: document.getElementById('email').value.trim(),
          password: document.getElementById('password').value,
          role: document.getElementById('role').value,
          location: document.getElementById('location').value.trim(),
          phone: document.getElementById('phone').value.trim(),
          skills: document.getElementById('skills').value.split(',').map(item => item.trim()).filter(Boolean),
          education: '',
          experience: '',
          bio: ''
        };
        if (!payload.name || !payload.email || !payload.password) {
          document.getElementById('registerMessage').textContent = 'Please fill in the required fields.';
          return;
        }
        state.users.push(payload);
        saveState(state);
        setCurrentUser(payload.id);
        const routes = { seeker: 'seeker-dashboard.html', employer: 'employer-dashboard.html', admin: 'admin-dashboard.html' };
        window.location.href = routes[payload.role] || 'Website.html';
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', setupPage);
