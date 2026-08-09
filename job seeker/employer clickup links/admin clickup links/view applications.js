const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadApplications() {

    const { data, error } = await client
        .from("Job Applications")
        .select("*");

    if (error) {

        console.error(error);

        alert("Failed to load applications.");

        return;
    }

    const table = document.getElementById("applications-table");

    table.innerHTML = "";

    data.forEach(application => {

        table.innerHTML += `

        <tr>

            <td>${application.applicationId}</td>

            <td>${application.jobId}</td>

            <td>${application.seekerId}</td>

            <td>${application.applicationDate}</td>

            <td>${application.applicationStatus}</td>

            <td>

                <button onclick="editApplication(${application.applicationId})">
                    Edit
                </button>

                <button onclick="deleteApplication(${application.applicationId})">
                    Delete
                </button>

            </td>

        </tr>

        `;
    });
}

async function editApplication(id) {

    const newStatus = prompt(
        "Enter the new status (Pending, Accepted, Rejected):"
    );

    if (newStatus === null) return;

    const { error } = await client
        .from("Job Applications")
        .update({
            applicationStatus: newStatus
        })
        .eq("applicationId", id);

    if (error) {

        console.error(error);

        alert("Failed to update application.");

        return;
    }

    alert("Application updated successfully.");

    loadApplications();
}

async function deleteApplication(id) {

    const answer = confirm(
        "Are you sure you want to delete this application?"
    );

    if (!answer) return;

    const { error } = await client
        .from("Job Applications")
        .delete()
        .eq("applicationId", id);

    if (error) {

        console.error(error);

        alert("Failed to delete application.");

        return;
    }

    alert("Application deleted successfully.");

    loadApplications();
}

loadApplications();