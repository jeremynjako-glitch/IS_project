const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadSeekers() {

    const { data, error } = await client
        .from("Job Seekers")
        .select("*");

    if (error) {

        console.error(error);

        alert("Failed to load job seekers.");

        return;
    }

    const table = document.getElementById("seekers-table");

    table.innerHTML = "";

    data.forEach(seeker => {

        table.innerHTML += `

        <tr>

            <td>${seeker.seekerID}</td>

            <td>${seeker.userID}</td>

            <td>${seeker.firstName}</td>

            <td>${seeker.lastName}</td>

            <td>${seeker.phoneNumber}</td>

            <td>${seeker.educationLevel}</td>

            <td>

                <button onclick="editSeeker(${seeker.seekerID})">
                    Edit
                </button>

                <button onclick="deleteSeeker(${seeker.seekerID})">
                    Delete
                </button>

            </td>

        </tr>

        `;
    });
}

async function editSeeker(id) {

    const firstName = prompt("Enter first name:");

    if (firstName === null) return;

    const lastName = prompt("Enter last name:");

    if (lastName === null) return;

    const { error } = await client
        .from("Job Seekers")
        .update({
            firstName: firstName,
            lastName: lastName
        })
        .eq("seekerID", id);

    if (error) {

        console.error(error);

        alert("Failed to update seeker.");

        return;
    }

    alert("Job seeker updated successfully.");

    loadSeekers();
}

async function deleteSeeker(id) {

    const answer = confirm(
        "Are you sure you want to delete this job seeker?"
    );

    if (!answer) return;

    const { error } = await client
        .from("Job Seekers")
        .delete()
        .eq("seekerID", id);

    if (error) {

        console.error(error);

        alert("Failed to delete seeker.");

        return;
    }

    alert("Job seeker deleted successfully.");

    loadSeekers();
}

loadSeekers();