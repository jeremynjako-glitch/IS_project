const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadApplications() {

    const { data: applications, error } = await client
        .from("Job Applications")
        .select("*");

    if (error) {

        console.log(error);

        alert(error.message);

        return;
    }

    const table = document.getElementById("decisionTable");

    table.innerHTML = "";

    for (let app of applications) {

        const { data: seeker } = await client
            .from("Job Seekers")
            .select("*")
            .eq("seekerId", app.seekerId)
            .single();

        const { data: vacancy } = await client
            .from("vacancie")
            .select("*")
            .eq("id", app.jobId)
            .single();

        const row = document.createElement("tr");

        row.innerHTML = `

            <td>

                ${seeker.firstName} ${seeker.lastName}

            </td>

            <td>

                ${vacancy.title}

            </td>

            <td>

                ${app.applicationStatus}

            </td>

            <td>

                <select id="decision-${app.applicationId}">

                    <option value="Pending">Pending</option>

                    <option value="Accepted">Accepted</option>

                    <option value="Rejected">Rejected</option>

                </select>

            </td>

            <td>

                <button onclick="updateDecision(${app.applicationId})">

                    Save

                </button>

            </td>

        `;

        table.appendChild(row);

    }

}

async function updateDecision(applicationId) {

    const decision = document.getElementById(

        `decision-${applicationId}`

    ).value;

    const { error } = await client

        .from("Job Applications")

        .update({

            applicationStatus: decision

        })

        .eq("applicationId", applicationId);

    if (error) {

        console.log(error);

        alert(error.message);

        return;

    }

    alert("Decision sent successfully!");

    loadApplications();

}

loadApplications();