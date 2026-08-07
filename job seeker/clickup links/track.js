const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadApplications() {

    const seekerId = localStorage.getItem("seekerId");

    if (!seekerId) {

        alert("Please log in again.");

        window.location.href = "../IS Project.html";

        return;

    }

    const loader = document.getElementById("loader");

    const tableBody = document.getElementById("tableBody");

    loader.style.display = "block";

    tableBody.innerHTML = "";

    const { data: applications, error } = await client

        .from("Job Applications")

        .select("*")

        .eq("seekerId", seekerId);

    loader.style.display = "none";

    if (error) {

        alert(error.message);

        console.log(error);

        return;

    }

    if (applications.length === 0) {

        tableBody.innerHTML =
            "<tr><td colspan='4'>No applications found.</td></tr>";

        return;

    }

    for (const application of applications) {

        console.log("Application:", application);

        console.log("Job ID:", application.jobId);

        const { data: job, error: jobError } = await client

            .from("vacancie")

            .select("*")

            .eq("id", application.jobId)

            .single();

        if (jobError) {

            console.log(jobError);

            continue;

        }

        tableBody.innerHTML += `

            <tr>

                <td>${job.title}</td>

                <td>${job.company}</td>

                <td>${application.applicationDate}</td>

                <td>${application.applicationStatus}</td>

            </tr>

        `;

    }

}

window.onload = function () {

    loadApplications();

    setInterval(loadApplications, 30000);

};
