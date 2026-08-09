const supabaseUrl =
    "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);


// ===============================
// LOAD USERS
// ===============================

async function loadUsers() {

    const table = document.getElementById("users-table");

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


    if (error) {

        console.error("Error loading users:", error);

        table.innerHTML = `
            <tr>
                <td colspan="4">
                    Failed to load users.
                </td>
            </tr>
        `;

        alert("Failed to load users.");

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
                    ${user.userId}
                </td>

                <td>
                    ${user.email}
                </td>

                <td>
                    ${user.role}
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


// ===============================
// EDIT USER
// ===============================

async function editUser(id) {

    const { data: user, error } = await client

        .from("Users")

        .select("*")

        .eq("userId", id)

        .single();


    if (error) {

        console.error(
            "Error finding user:",
            error
        );

        alert(
            "Could not find the user."
        );

        return;
    }


    // CHANGE EMAIL

    const newEmail = prompt(

        "Enter the new email:",

        user.email

    );


    if (newEmail === null) {

        return;

    }


    if (newEmail.trim() === "") {

        alert(
            "Email cannot be empty."
        );

        return;

    }


    // CHANGE ROLE

    const newRole = prompt(

        "Enter the new role (admin, employer, job seeker):",

        user.role

    );


    if (newRole === null) {

        return;

    }


    if (newRole.trim() === "") {

        alert(
            "Role cannot be empty."
        );

        return;

    }


    const { error: updateError } = await client

        .from("Users")

        .update({

            email: newEmail.trim(),

            role: newRole.trim()

        })

        .eq("userId", id);


    if (updateError) {

        console.error(
            "Update error:",
            updateError
        );

        alert(
            "Failed to update user: " +
            updateError.message
        );

        return;

    }


    alert(
        "✅ User updated successfully."
    );


    loadUsers();

}


// ===============================
// DELETE USER
// ===============================

async function deleteUser(id) {

    const answer = confirm(

        "Are you sure you want to delete this user?"

    );


    if (!answer) {

        return;

    }


    const { error } = await client

        .from("Users")

        .delete()

        .eq("userId", id);


    if (error) {

        console.error(
            "Delete error:",
            error
        );

        alert(

            "Could not delete user.\n\n" +

            "The user may be linked to another table.\n\n" +

            error.message

        );

        return;

    }


    alert(
        "✅ User deleted successfully."
    );


    loadUsers();

}


// ===============================
// START
// ===============================

window.onload = function () {

    loadUsers();

};