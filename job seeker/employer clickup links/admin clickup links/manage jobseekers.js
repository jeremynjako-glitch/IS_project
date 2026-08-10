const supabaseUrl =
    "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);


// ========================================
// LOAD JOB SEEKERS
// ========================================

async function loadSeekers() {

    const table = document.getElementById("seekers-table");

    if (!table) {
        console.error("seekers-table was not found.");
        return;
    }

    table.innerHTML = `
        <tr>
            <td colspan="7">
                Loading job seekers...
            </td>
        </tr>
    `;


    const { data, error } = await client
        .from("Job Seekers")
        .select("*");


    console.log("Job Seekers data:", data);
    console.log("Job Seekers error:", error);


    if (error) {

        console.error(
            "Failed to load Job Seekers:",
            error
        );

        table.innerHTML = `
            <tr>
                <td colspan="7">
                    Failed to load job seekers.
                </td>
            </tr>
        `;

        alert(
            "Failed to load job seekers:\n\n" +
            error.message
        );

        return;
    }


    table.innerHTML = "";


    if (!data || data.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="7">
                    No job seekers found.
                </td>
            </tr>
        `;

        return;
    }


    data.forEach(seeker => {

        table.innerHTML += `

            <tr>

                <td>
                    ${seeker.seekerId ?? ""}
                </td>

                <td>
                    ${seeker.userID ?? ""}
                </td>

                <td>
                    ${seeker.firstName ?? ""}
                </td>

                <td>
                    ${seeker.lastName ?? ""}
                </td>

                <td>
                    ${seeker.phoneNumber ?? ""}
                </td>

                <td>
                    ${seeker.educationLevel ?? ""}
                </td>

                <td>

                    <button
                        class="edit-btn"
                        onclick="editSeeker(${seeker.seekerId})"
                    >
                        Edit
                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteSeeker(${seeker.seekerId})"
                    >
                        Delete
                    </button>

                </td>

            </tr>

        `;

    });

}


// ========================================
// EDIT JOB SEEKER
// ========================================

async function editSeeker(id) {

    console.log(
        "Editing Job Seeker:",
        id
    );


    const {
        data: seeker,
        error
    } = await client

        .from("Job Seekers")

        .select("*")

        .eq("seekerId", id)

        .single();


    if (error) {

        console.error(
            "Find seeker error:",
            error
        );

        alert(
            "Could not find this job seeker.\n\n" +
            error.message
        );

        return;
    }


    const firstName = prompt(
        "Enter first name:",
        seeker.firstName || ""
    );


    if (firstName === null) {
        return;
    }


    const lastName = prompt(
        "Enter last name:",
        seeker.lastName || ""
    );


    if (lastName === null) {
        return;
    }


    const phoneNumber = prompt(
        "Enter phone number:",
        seeker.phoneNumber || ""
    );


    if (phoneNumber === null) {
        return;
    }


    const educationLevel = prompt(
        "Enter education level:",
        seeker.educationLevel || ""
    );


    if (educationLevel === null) {
        return;
    }


    const {
        data: updatedSeeker,
        error: updateError
    } = await client

        .from("Job Seekers")

        .update({

            firstName:
                firstName.trim(),

            lastName:
                lastName.trim(),

            phoneNumber:
                phoneNumber.trim(),

            educationLevel:
                educationLevel.trim()

        })

        .eq("seekerId", id)

        .select();


    if (updateError) {

        console.error(
            "Update error:",
            updateError
        );

        alert(
            "Failed to update job seeker:\n\n" +
            updateError.message
        );

        return;
    }


    if (
        !updatedSeeker ||
        updatedSeeker.length === 0
    ) {

        alert(
            "The job seeker was not updated.\n\n" +
            "Check the UPDATE RLS policy on the Job Seekers table."
        );

        return;
    }


    alert(
        "✅ Job seeker updated successfully."
    );


    loadSeekers();

}


// ========================================
// DELETE JOB SEEKER
// ========================================

async function deleteSeeker(id) {

    console.log(
        "Deleting Job Seeker:",
        id
    );


    const answer = confirm(

        "Are you sure you want to delete this job seeker profile?\n\n" +

        "This will delete the Job Seeker profile only. " +

        "The user's login account will remain."

    );


    if (!answer) {
        return;
    }


    const {
        data: deletedSeeker,
        error
    } = await client

        .from("Job Seekers")

        .delete()

        .eq("seekerId", id)

        .select();


    console.log(
        "Deleted seeker:",
        deletedSeeker
    );

    console.log(
        "Delete error:",
        error
    );


    if (error) {

        console.error(
            "Delete error:",
            error
        );

        alert(
            "❌ Failed to delete job seeker:\n\n" +
            error.message
        );

        return;
    }


    if (
        !deletedSeeker ||
        deletedSeeker.length === 0
    ) {

        alert(

            "⚠️ The job seeker was NOT deleted.\n\n" +

            "Supabase did not return a deleted record.\n\n" +

            "Check the DELETE RLS policy on the Job Seekers table."

        );

        return;
    }


    alert(
        "✅ Job seeker profile deleted successfully."
    );


    loadSeekers();

}


// ========================================
// PAGE LOAD
// ========================================

window.addEventListener(
    "load",
    function () {

        loadSeekers();

    }
);