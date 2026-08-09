const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadVacancies() {

    const container = document.getElementById(
        "vacancies-container"
    );

    const loader = document.getElementById(
        "loader"
    );

    container.innerHTML = "";

    const { data, error } = await client

        .from("vacancie")

        .select("*");

    loader.style.display = "none";

    if (error) {

        console.log("Vacancy Error:", error);

        container.innerHTML =
            "<p>Failed to load vacancies.</p>";

        return;
    }

    if (data.length === 0) {

        container.innerHTML =
            "<p>No vacancies available.</p>";

        return;
    }

    data.forEach(vacancy => {

        container.innerHTML += `

            <div class="vacancy-card">

                <h2>${vacancy.title}</h2>

                <p><strong>Company:</strong> ${vacancy.company}</p>

                <p><strong>Location:</strong> ${vacancy.location}</p>

                <p><strong>Status:</strong> ${vacancy.status}</p>

                <button onclick="applyForJob(${vacancy.id})">

                    Apply

                </button>

            </div>

        `;

    });

}

async function applyForJob(jobId) {

    const seekerId = localStorage.getItem(
        "seekerId"
    );

    if (!seekerId) {

        alert("Please log in again.");

        return;

    }

    const { data: existingApplication } = await client

        .from("Job Applications")

        .select("*")

        .eq("jobId", jobId)

        .eq("seekerId", seekerId);

    if (

        existingApplication &&

        existingApplication.length > 0

    ) {

        alert(

            "You have already applied for this job."

        );

        return;

    }

    const { error } = await client

        .from("Job Applications")

        .insert([

            {

                jobId: jobId,

                seekerId: seekerId,

                applicationDate: new Date()

                    .toISOString()

                    .split("T")[0],

                applicationStatus: "Pending"

            }

        ]);

    if (error) {

        console.log(

            "Application Error:",

            error

        );

        alert(

            "Failed to submit application."

        );

        return;

    }

    alert(

        "Application submitted successfully!"

    );

}

loadVacancies();