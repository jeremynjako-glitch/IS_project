console.log("View candidates JS loaded");

const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadCandidates() {

    const { data: applications, error } = await client
        .from("Job Applications")
        .select("*");

    if (error) {
        console.log("Application Error:", error);
        return;
    }

    const table = document.getElementById("candidateTable");

    table.innerHTML = "";

    for (let app of applications) {

        const { data: seeker, error: seekerError } = await client
            .from("Job Seekers")
            .select("*")
            .eq("seekerId", app.seekerId)
            .single();

        const { data: vacancy, error: vacancyError } = await client
            .from("vacancie")
            .select("*")
            .eq("id", app.jobId)
            .single();

        if (seekerError || vacancyError) {
            console.log(seekerError);
            console.log(vacancyError);
            continue;
        }

        const row = document.createElement("tr");

        row.innerHTML = `

            <td>${seeker.firstName} ${seeker.lastName}</td>

            <td>${seeker.email}</td>

            <td>${vacancy.title}</td>

            <td>${seeker.skills}</td>

            <td>${app.applicationStatus}</td>

            <td>${app.applicationDate}</td>

        `;

        table.appendChild(row);
    }
}

loadCandidates();