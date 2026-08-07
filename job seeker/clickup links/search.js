const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadJobs() {

    const loader = document.getElementById("loader");

    const jobsContainer = document.getElementById(
        "jobs-container"
    );

    loader.style.display = "block";

    jobsContainer.innerHTML = "";

    const { data, error } = await client

        .from("vacancie")

        .select("*");

    loader.style.display = "none";

    if (error) {

        console.log(error);

        jobsContainer.innerHTML =

            "<h3>❌ Error loading jobs.</h3>";

        return;

    }

    if (data.length === 0) {

        jobsContainer.innerHTML =

            "<h3>No jobs available.</h3>";

        return;

    }

    data.forEach(job => {

        jobsContainer.innerHTML += `

            <div class="job-card">

                <h2>${job.title}</h2>

                <p><strong>Company:</strong> ${job.company}</p>

                <p><strong>Location:</strong> ${job.location}</p>

                <p><strong>Status:</strong> ${job.status}</p>

                <button onclick="applyJob('${job.id}')">
                    Apply
                  </button>

            </div>

        `;

    });

}

async function applyJob(jobId) {

    console.log("Job ID:", jobId);

    const seekerId = localStorage.getItem("seekerId");

    console.log("Seeker ID:", seekerId);

    if (!seekerId) {

        alert("Please log in again.");

        return;

    }

    const { error } = await client
        .from("Job Applications")
        .insert([
            {
                jobId: jobId,
                seekerId: Number(seekerId),
                applicationDate: new Date()
                    .toISOString()
                    .split("T")[0],
                applicationStatus: "Pending"
            }
        ]);

    if (error) {

        alert("❌ " + error.message);

        console.log(error);

        return;

    }

    alert("✅ Application submitted successfully!");

}

window.onload = function () {

    loadJobs();

    setInterval(loadJobs, 30000);

};