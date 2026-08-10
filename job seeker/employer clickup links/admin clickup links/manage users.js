const supabaseUrl =
    "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);


// ========================================
// LOAD USERS
// ========================================

async function loadUsers() {

    const table = document.getElementById("users-table");

    if (!table) {
        console.error("users-table was not found.");
        return;
    }

    table.innerHTML = `
        <tr>
            <td colspan="4">
                Loading users...
            </td>
        </tr>
    `;


    const { data, error } = await client
        .from("Users")
        .select("*");


    console.log("Users:", data);
    console.log("Users error:", error);


    if (error) {

        console.error(error);

        table.innerHTML = `
            <tr>
                <td colspan="4">
                    Failed to load users.
                </td>
            </tr>
        `;

        alert(
            "Failed to load users:\n\n" +
            error.message
        );

        return;
    }


    table.innerHTML = "";


    if (!data || data.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="4">
                    No users found.
                </td>
            </tr>
        `;

        return;
    }


    data.forEach(user => {

        table.innerHTML += `

            <tr>

                <td>
                    ${user.userId ?? ""}
                </td>

                <td>
                    ${user.email ?? ""}
                </td>

                <td>
                    ${user.role ?? ""}
                </td>

                <td>

                    <button
                        class="edit-btn"
                        onclick="editUser(${user.userId})"
                    >
                        Edit
                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteUser(${user.userId})"
                    >
                        Delete
                    </button>

                </td>

            </tr>

        `;

    });

}


// ========================================
// EDIT USER
// ========================================

async function editUser(id) {

    console.log("Editing user:", id);


    const {
        data: user,
        error
    } = await client

        .from("Users")

        .select("*")

        .eq("userId", id)

        .single();


    if (error) {

        console.error(
            "Find user error:",
            error
        );

        alert(
            "Could not find the user.\n\n" +
            error.message
        );

        return;
    }


    // EMAIL

    const newEmail = prompt(
        "Enter the new email:",
        user.email || ""
    );


    if (newEmail === null) {
        return;
    }


    // ROLE

    const newRole = prompt(
        "Enter the new role (admin, employer, job seeker):",
        user.role || ""
    );


    if (newRole === null) {
        return;
    }


    const role = newRole
        .trim()
        .toLowerCase();


    const validRoles = [
        "admin",
        "employer",
        "job seeker"
    ];


    if (!validRoles.includes(role)) {

        alert(
            "Invalid role.\n\n" +
            "Use:\n" +
            "admin\n" +
            "employer\n" +
            "job seeker"
        );

        return;
    }


    // UPDATE

    const {
        data: updatedUser,
        error: updateError
    } = await client

        .from("Users")

        .update({

            email: newEmail.trim(),

            role: role

        })

        .eq("userId", id)

        .select();


    if (updateError) {

        console.error(
            "Update error:",
            updateError
        );

        alert(
            "Failed to update user.\n\n" +
            updateError.message
        );

        return;
    }


    if (
        !updatedUser ||
        updatedUser.length === 0
    ) {

        alert(
            "The user was not updated.\n\n" +
            "Check the UPDATE RLS policy on the Users table."
        );

        return;
    }


    alert(
        "✅ User updated successfully."
    );


    loadUsers();

}


// ========================================
// DELETE USER
// ========================================

async function deleteUser(id) {

    console.log(
        "Starting deletion for user:",
        id
    );


    const answer = confirm(

        "Are you sure you want to delete this user?\n\n" +

        "If this user has an Employer or Job Seeker profile, " +

        "the linked profile will also be deleted."

    );


    if (!answer) {
        return;
    }


    // ========================================
    // STEP 1: CHECK EMPLOYER
    // ========================================

    console.log(
        "Checking Employer profile..."
    );


    const {
        data: employer,
        error: employerCheckError
    } = await client

        .from("Employers")

        .select("employerId")

        .eq("userId", id)

        .maybeSingle();


    if (employerCheckError) {

        console.error(
            "Employer check error:",
            employerCheckError
        );

        alert(

            "Could not check Employer profile.\n\n" +

            employerCheckError.message

        );

        return;
    }


    // ========================================
    // STEP 2: DELETE EMPLOYER
    // ========================================

    if (employer) {

        console.log(
            "Employer found:",
            employer.employerId
        );


        const {
            data: deletedEmployer,
            error: employerDeleteError
        } = await client

            .from("Employers")

            .delete()

            .eq(
                "employerId",
                employer.employerId
            )

            .select();


        if (employerDeleteError) {

            console.error(
                "Employer delete error:",
                employerDeleteError
            );

            alert(

                "Could not delete the Employer profile.\n\n" +

                employerDeleteError.message

            );

            return;
        }


        if (
            !deletedEmployer ||
            deletedEmployer.length === 0
        ) {

            alert(

                "The Employer profile was not deleted.\n\n" +

                "Check the DELETE RLS policy on the Employers table."

            );

            return;
        }


        console.log(
            "Employer profile deleted."
        );
    }


    // ========================================
    // STEP 3: CHECK JOB SEEKER
    // ========================================

    console.log(
        "Checking Job Seeker profile..."
    );


    const {
        data: seeker,
        error: seekerCheckError
    } = await client

        .from("Job Seekers")

        .select("seekerId")

        .eq("userId", id)

        .maybeSingle();


    if (seekerCheckError) {

        console.error(
            "Job seeker check error:",
            seekerCheckError
        );

        alert(

            "Could not check Job Seeker profile.\n\n" +

            seekerCheckError.message

        );

        return;
    }


    // ========================================
    // STEP 4: DELETE JOB SEEKER
    // ========================================

    if (seeker) {

        console.log(
            "Job Seeker found:",
            seeker.seekerId
        );


        const {
            data: deletedSeeker,
            error: seekerDeleteError
        } = await client

            .from("Job Seekers")

            .delete()

            .eq(
                "seekerId",
                seeker.seekerId
            )

            .select();


        if (seekerDeleteError) {

            console.error(
                "Job seeker delete error:",
                seekerDeleteError
            );

            alert(

                "Could not delete the Job Seeker profile.\n\n" +

                seekerDeleteError.message

            );

            return;
        }


        if (
            !deletedSeeker ||
            deletedSeeker.length === 0
        ) {

            alert(

                "The Job Seeker profile was not deleted.\n\n" +

                "Check the DELETE RLS policy on the Job Seekers table."

            );

            return;
        }


        console.log(
            "Job Seeker profile deleted."
        );
    }


    // ========================================
    // STEP 5: DELETE USER
    // ========================================

    console.log(
        "Deleting User:",
        id
    );


    const {
        data: deletedUser,
        error: userDeleteError
    } = await client

        .from("Users")

        .delete()

        .eq("userId", id)

        .select();


    if (userDeleteError) {

        console.error(
            "User delete error:",
            userDeleteError
        );

        alert(

            "Could not delete the user.\n\n" +

            userDeleteError.message

        );

        return;
    }


    // ========================================
    // STEP 6: VERIFY DELETION
    // ========================================

    if (
        !deletedUser ||
        deletedUser.length === 0
    ) {

        console.error(
            "No user was deleted."
        );

        alert(

            "The user was NOT deleted.\n\n" +

            "Supabase did not return a deleted user.\n\n" +

            "Check the DELETE RLS policy on the Users table."

        );

        return;
    }


    // ========================================
    // SUCCESS
    // ========================================

    console.log(
        "User successfully deleted:",
        deletedUser
    );


    alert(
        "✅ User and linked profile deleted successfully."
    );


    loadUsers();

}


// ========================================
// PAGE LOAD
// ========================================

window.addEventListener(
    "load",
    function () {

        loadUsers();

    }
);