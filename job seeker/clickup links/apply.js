const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";
const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(supabaseUrl, supabaseKey);

let selectedJobId = null;

// Helper to sanitize HTML input (prevents XSS)
function escapeHtml(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// ========================================
// LOAD AVAILABLE JOBS
// ========================================
async function loadVacancies() {
    const container = document.getElementById("vacancies-container");
    if (!container) return;

    container.innerHTML = "<p>Loading available jobs...</p>";

    // Ensure the table name matches your Supabase schema (e.g., 'vacancies' or 'vacancie')
    const { data, error } = await client.from("vacancie").select("*");

    if (error) {
        console.error("Vacancy error:", error);
        container.innerHTML = "<p>Failed to load available jobs.</p>";
        alert("Failed to load vacancies:\n\n" + error.message);
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = "<p>No available jobs found.</p>";
        return;
    }

    container.innerHTML = "";

    data.forEach(function(job) {
        const card = document.createElement("div");
        card.className = "job-card";
        
        card.innerHTML = `
            <h2>${escapeHtml(job.title) || "Untitled Job"}</h2>
            <p><strong>Company:</strong> ${escapeHtml(job.company) || "Not specified"}</p>
            <p><strong>Location:</strong> ${escapeHtml(job.location) || "Not specified"}</p>
            <p><strong>Status:</strong> ${escapeHtml(job.status) || "Open"}</p>
            <button type="button" class="apply-btn">Apply</button>
        `;

        const applyBtn = card.querySelector(".apply-btn");
        applyBtn.addEventListener("click", () => openApplicationForm(job.id));

        container.appendChild(card);
    });
}

// ========================================
// OPEN APPLICATION FORM
// ========================================
async function openApplicationForm(jobId) {
    selectedJobId = jobId;
    const rawSeekerId = localStorage.getItem("seekerId");

    if (!rawSeekerId) {
        alert("Please login again.");
        window.location.href = "../IS Project.html";
        return;
    }

    // Convert to integer if your DB expects an integer ID
    const seekerId = isNaN(rawSeekerId) ? rawSeekerId : parseInt(rawSeekerId, 10);

    const { data: job, error } = await client
        .from("vacancie")
        .select("*")
        .eq("id", jobId)
        .single();

    if (error) {
        console.error("Fetch job error:", error);
        alert("Could not load this vacancy:\n\n" + error.message);
        return;
    }

    // CHECK IF ALREADY APPLIED
    const { data: existingApplication, error: appError } = await client
        .from("Job Applications")
        .select("applicationId")
        .eq("jobId", jobId)
        .eq("seekerId", seekerId);

    if (appError) {
        console.error("Check application error:", appError);
    }

    if (existingApplication && existingApplication.length > 0) {
        alert("You have already applied for this job.");
        return;
    }

    const selectedJobElem = document.getElementById("selected-job");
    if (selectedJobElem) {
        selectedJobElem.textContent = `Applying for: ${job.title || "Job"} | Company: ${job.company || "Not specified"}`;
    }

    const formContainer = document.getElementById("application-form-container");
    if (formContainer) {
        formContainer.style.display = "block";
        formContainer.scrollIntoView({ behavior: "smooth" });
    }
}

// ========================================
// SUBMIT APPLICATION
// ========================================
const appForm = document.getElementById("applicationForm");
if (appForm) {
    appForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        if (!selectedJobId) {
            alert("Please select a job first.");
            return;
        }

        const rawSeekerId = localStorage.getItem("seekerId");
        if (!rawSeekerId) {
            alert("Please login again.");
            window.location.href = "../IS Project.html";
            return;
        }

        const seekerId = isNaN(rawSeekerId) ? rawSeekerId : parseInt(rawSeekerId, 10);

        // GET FORM VALUES
        const cvFile = document.getElementById("cv")?.files[0];
        const phoneNumber = document.getElementById("phoneNumber")?.value.trim() || "";
        const educationLevel = document.getElementById("educationLevel")?.value || "";
        const qualifications = document.getElementById("qualifications")?.value.trim() || "";
        const skills = document.getElementById("skills")?.value.trim() || "";
        const yearsOfExperience = document.getElementById("yearsOfExperience")?.value || "0";
        const experience = document.getElementById("experience")?.value.trim() || "";
        const coverLetter = document.getElementById("coverLetter")?.value.trim() || "";
        const additionalInformation = document.getElementById("additionalInformation")?.value.trim() || "";

        // VALIDATE CV
        if (!cvFile) {
            alert("Please upload your CV.");
            return;
        }

        const allowedTypes = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ];

        if (!allowedTypes.includes(cvFile.type)) {
            alert("Please upload a PDF, DOC, or DOCX file.");
            return;
        }

        if (cvFile.size > 5 * 1024 * 1024) {
            alert("CV must be smaller than 5MB.");
            return;
        }

        // UPLOAD CV
        const fileExtension = cvFile.name.split(".").pop();
        const fileName = `${seekerId}_${Date.now()}.${fileExtension}`;
        const filePath = `applications/${fileName}`;

        const { data: uploadData, error: uploadError } = await client
            .storage
            .from("cvs")
            .upload(filePath, cvFile, {
                cacheControl: "3600",
                upsert: false
            });

        if (uploadError) {
            console.error("CV upload error:", uploadError);
            alert("Failed to upload CV:\n\n" + uploadError.message);
            return;
        }

        // GET CV PUBLIC URL
        const { data: publicUrlData } = client
            .storage
            .from("cvs")
            .getPublicUrl(filePath);

        const cvUrl = publicUrlData.publicUrl;

        // SAVE APPLICATION
        const { data: application, error: applicationError } = await client
            .from("Job Applications")
            .insert([{
                jobId: selectedJobId,
                seekerId: seekerId,
                applicationDate: new Date().toISOString().split("T")[0],
                applicationStatus: "Pending",
                coverLetter: coverLetter,
                skills: skills,
                qualifications: qualifications,
                educationLevel: educationLevel,
                experience: experience,
                yearsOfExperience: parseInt(yearsOfExperience, 10) || 0,
                phoneNumber: phoneNumber,
                cvUrl: cvUrl,
                additionalInformation: additionalInformation
            }])
            .select()
            .single();

        if (applicationError) {
            console.error("Application error:", applicationError);

            // Clean up uploaded file on insert failure
            await client.storage.from("cvs").remove([filePath]);

            alert("Failed to save application:\n\n" + applicationError.message);
            return;
        }

        alert("✅ Application submitted successfully!");

        document.getElementById("applicationForm").reset();
        document.getElementById("application-form-container").style.display = "none";
        selectedJobId = null;

        loadVacancies();
    });
}

// ========================================
// CANCEL APPLICATION
// ========================================
function cancelApplication() {
    selectedJobId = null;
    const form = document.getElementById("applicationForm");
    if (form) form.reset();
    
    const container = document.getElementById("application-form-container");
    if (container) container.style.display = "none";
}

// ========================================
// LOGOUT
// ========================================
function logout() {
    localStorage.clear();
    window.location.href = "../IS Project.html";
}

// ========================================
// PAGE LOAD
// ========================================
window.addEventListener("load", function() {
    loadVacancies();
});
