const supabaseUrl =
    "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(

    supabaseUrl,

    supabaseKey

);

async function loadCandidates() {

    const container = document.getElementById(
        "candidates-container"
    );

    container.innerHTML = "<h2>Loading...</h2>";

    const { data: applications, error } = await client

        .from("Job Applications")

        .select("*");

    if (error) {

        container.innerHTML = error.message;

        console.log(error);

        return;

    }

    container.innerHTML = "";

    if (applications.length === 0) {

        container.innerHTML =
            "<h2>No candidates found.</h2>";

        return;

    }

    for (const application of applications) {

        const { data: seeker } = await client

            .from("Job Seekers")

            .select("*")

            .eq("seekerId", application.seekerId)

            .single();

        const { data: job } = await client

            .from("vacancie")

            .select("*")

            .eq("id", application.jobId)

            .single();

        container.innerHTML += `

        <div class="card">

            <h2>${job.title}</h2>

            <p>

                <strong>Name:</strong>

                ${seeker.firstName} ${seeker.lastName}

            </p>

            <p>

                <strong>Email:</strong>

                ${seeker.email}

            </p>

            <p>

                <strong>Date Applied:</strong>

                ${application.applicationDate}

            </p>

            <p>

                <strong>Status:</strong>

                ${application.applicationStatus}

            </p>

            <button

                class="accept-btn"

                onclick="updateStatus(

                    ${application.applicationId},

                    'Accepted'

                )"

            >

                Accept

            </button>

            <button

                class="reject-btn"

                onclick="updateStatus(

                    ${application.applicationId},

                    'Rejected'

                )"

            >

                Reject

            </button>

        </div>

        `;

    }

}

async function updateStatus(

    applicationId,

    status

) {

    const { error } = await client

        .from("Job Applications")

        .update({

            applicationStatus: status

        })

        .eq(

            "applicationId",

            applicationId

        );

    if (error) {

        alert(error.message);

        return;

    }

    alert(

        "Candidate updated successfully"

    );

    loadCandidates();

}

window.onload = loadCandidates;