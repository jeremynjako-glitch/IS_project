// app.js — Supabase-backed version.
// Requires supabaseClient.js (defines `sb`) to be loaded first.

// --------------------------------------------------------------------------
// Auth + profile helpers
// --------------------------------------------------------------------------

// Returns the merged { ...authUser, ...profileRow } for the signed-in user,
// or null if nobody is signed in. Replaces the old getCurrentUser().
async function getCurrentUser() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await sb
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error || !profile) return null;
  return { ...profile, email: user.email };
}

// Redirects to login.html if not signed in, or if signed in with the wrong role.
// Usage: const user = await requireAuth(['seeker']); if (!user) return;
async function requireAuth(allowedRoles = []) {
  const user = await getCurrentUser();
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

async function signIn(email, password) {
  return sb.auth.signInWithPassword({ email, password });
}

// Creates the auth user AND the matching profiles row in one step.
async function signUpUser(profileData) {
  const { email, password, ...rest } = profileData;

  const { data: signUpData, error: signUpError } = await sb.auth.signUp({ email, password });
  if (signUpError) return { error: signUpError };

  const userId = signUpData.user?.id;
  if (!userId) return { error: { message: 'Could not create account — check your email confirmation settings.' } };

  const { error: profileError } = await sb.from('profiles').insert({ id: userId, ...rest });
  if (profileError) return { error: profileError };

  return { data: signUpData };
}

async function logout() {
  await sb.auth.signOut();
  window.location.href = 'login.html';
}

// --------------------------------------------------------------------------
// Jobs
// --------------------------------------------------------------------------

// statusFilter: 'approved' | 'pending' | 'rejected' | null (null = whatever RLS allows)
async function getJobs(statusFilter = null) {
  let query = sb.from('jobs').select('*').order('created_at', { ascending: false });
  if (statusFilter) query = query.eq('status', statusFilter);
  const { data, error } = await query;
  if (error) { console.error(error); return []; }
  return data;
}

async function getJobsForEmployer(employerId) {
  const { data, error } = await sb.from('jobs').select('*').eq('employer_id', employerId).order('created_at', { ascending: false });
  if (error) { console.error(error); return []; }
  return data;
}

async function createJob(job) {
  const { data, error } = await sb.from('jobs').insert(job).select().single();
  if (error) console.error(error);
  return { data, error };
}

async function updateJobStatus(jobId, status) {
  const { error } = await sb.from('jobs').update({ status }).eq('id', jobId);
  if (error) console.error(error);
  return { error };
}

// --------------------------------------------------------------------------
// Applications
// --------------------------------------------------------------------------

async function getApplicationsForSeeker(seekerId) {
  // Pull the related job row in the same query via Supabase's foreign-key join syntax.
  const { data, error } = await sb
    .from('applications')
    .select('*, jobs(*)')
    .eq('seeker_id', seekerId)
    .order('applied_at', { ascending: false });
  if (error) { console.error(error); return []; }
  return data;
}

async function getApplicationsForEmployer(employerId) {
  const { data, error } = await sb
    .from('applications')
    .select('*, jobs!inner(*), profiles!applications_seeker_id_fkey(*)')
    .eq('jobs.employer_id', employerId);
  if (error) { console.error(error); return []; }
  return data;
}

async function applyToJob(jobId, seekerId, coverLetter = '') {
  const { data, error } = await sb
    .from('applications')
    .insert({ job_id: jobId, seeker_id: seekerId, cover_letter: coverLetter })
    .select()
    .single();
  if (error) console.error(error);
  return { data, error };
}

async function updateApplicationStatus(applicationId, status) {
  const { error } = await sb.from('applications').update({ status }).eq('id', applicationId);
  if (error) console.error(error);
  return { error };
}

// --------------------------------------------------------------------------
// Candidates (for employer dashboard)
// --------------------------------------------------------------------------

async function getSeekers(limit = 20) {
  const { data, error } = await sb.from('profiles').select('*').eq('role', 'seeker').limit(limit);
  if (error) { console.error(error); return []; }
  return data;
}

// --------------------------------------------------------------------------
// Pure helpers (unchanged from the localStorage version)
// --------------------------------------------------------------------------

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

// --------------------------------------------------------------------------
// Page bootstrap — handles the login/register forms; every other page's
// own inline <script> block does its own async data-fetching (see the
// updated .html files).
// --------------------------------------------------------------------------

async function setupPage() {
  const user = await getCurrentUser();
  renderNav(user);
  const page = document.body.dataset.page || 'home';

  if (page === 'login') {
    const form = document.getElementById('loginForm');
    if (form) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const msg = document.getElementById('loginMessage');
        msg.textContent = 'Signing you in...';

        const { data, error } = await signIn(email, password);
        if (error) {
          msg.textContent = error.message;
          return;
        }
        const profile = await getCurrentUser();
        const routes = { seeker: 'seeker-dashboard.html', employer: 'employer-dashboard.html', admin: 'admin-dashboard.html' };
        window.location.href = routes[profile?.role] || 'Website.html';
      });
    }
  }

  if (page === 'register') {
    const form = document.getElementById('registerForm');
    if (form) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const msgEl = document.getElementById('registerMessage');
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;

        if (!name || !email || !password) {
          msgEl.textContent = 'Please fill in the required fields.';
          return;
        }
        msgEl.textContent = 'Creating your account...';

        const { error } = await signUpUser({
          name, email, password, role,
          location: document.getElementById('location').value.trim(),
          phone: document.getElementById('phone').value.trim(),
          skills: document.getElementById('skills').value.split(',').map(s => s.trim()).filter(Boolean),
          education: '', experience: '', bio: ''
        });

        if (error) {
          msgEl.textContent = error.message;
          return;
        }
        const routes = { seeker: 'seeker-dashboard.html', employer: 'employer-dashboard.html', admin: 'admin-dashboard.html' };
        window.location.href = routes[role] || 'Website.html';
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', setupPage);
