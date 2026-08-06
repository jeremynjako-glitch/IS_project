const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadVacancies() {

    const container = document.getElementById(
        "vacancies-container"
    );

    container.innerHTML = "<h2>Loading vacancies...</h2>";

    const { data, error } = await client

        .from("vacancie")

        .select("*");

    if (error) {

        console.log(error);

        container.innerHTML =
            "<h2>Error loading vacancies.</h2>";

        return;

    }

    if (data.length === 0) {

        container.innerHTML =
            "<h2>No vacancies available.</h2>";

        return;

    }

    container.innerHTML = "";

    data.forEach(job => {

        container.innerHTML += `

            <div class="vacancy-card">

                <h2>${job.title}</h2>

                <p><strong>Company:</strong> ${job.company}</p>

                <p><strong>Location:</strong> ${job.location}</p>

                <p><strong>Status:</strong> ${job.status}</p>

                <button onclick="applyJob(${job.id})">

                    Apply

                </button>

            </div>

        `;

    });

}

async function applyJob(jobId) {

    const seekerId = localStorage.getItem(
        "seekerId"
    );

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

        console.log(error);

        alert("❌ " + error.message);

        return;

    }

    alert("✅ Application submitted successfully!");

}

window.onload = function () {

    loadVacancies();

    setInterval(loadVacancies, 30000);

};