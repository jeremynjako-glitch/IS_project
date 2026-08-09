const supabaseUrl =
    "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";


const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);


// ========================================
// LOAD EMPLOYERS
// ========================================

async function loadEmployers() {

    const table =
        document.getElementById("employers-table");

    const loading =
        document.getElementById("loading");


    loading.textContent =
        "Loading employers...";


    const { data, error } = await client

        .from("Employers")

        .select("*");


    console.log("Employers:", data);

    console.log("Employer error:", error);


    if (error) {

        console.error(error);

        loading.textContent =
            "Failed to load employers.";

        alert(
            "Failed to load employers:\n\n" +
            error.message
        );

        return;

    }


    loading.style.display = "none";


    table.innerHTML = "";


    if (!data || data.length === 0) {

        table.innerHTML = `

            <tr>

                <td colspan="7">

                    No employers found.

                </td>

            </tr>

        `;

        return;

    }


    data.forEach(employer => {

        table.innerHTML += `

            <tr>

                <td>
                    ${employer.employerId ?? ""}
                </td>

                <td>
                    ${employer.userId ?? ""}
                </td>

                <td>
                    ${employer.companyName ?? ""}
                </td>

                <td>
                    ${employer.industryType ?? ""}
                </td>

                <td>
                    ${employer.companywebsite ?? ""}
                </td>

                <td>
                    ${employer.companyDescription ?? ""}
                </td>

                <td>

                    <button
                        class="edit-btn"
                        onclick="editEmployer(${employer.employerId})"
                    >
                        Edit
                    </button>

                    <button
                        class="remove-btn"
                        onclick="removeEmployer(${employer.employerId})"
                    >
                        Remove
                    </button>

                </td>

            </tr>

        `;

    });

}


// ========================================
// EDIT EMPLOYER
// ========================================

async function editEmployer(id) {


    // FIND EMPLOYER

    const { data: employer, error } = await client

        .from("Employers")

        .select("*")

        .eq("employerId", id)

        .single();


    if (error) {

        console.error(error);

        alert(
            "Could not find employer."
        );

        return;

    }


    // COMPANY NAME

    const companyName = prompt(

        "Enter company name:",

        employer.companyName || ""

    );


    if (companyName === null) {

        return;

    }


    // INDUSTRY

    const industryType = prompt(

        "Enter industry type:",

        employer.industryType || ""

    );


    if (industryType === null) {

        return;

    }


    // WEBSITE

    const companywebsite = prompt(

        "Enter company website:",

        employer.companywebsite || ""

    );


    if (companywebsite === null) {

        return;

    }


    // DESCRIPTION

    const companyDescription = prompt(

        "Enter company description:",

        employer.companyDescription || ""

    );


    if (companyDescription === null) {

        return;

    }


    // UPDATE DATABASE

    const { error: updateError } = await client

        .from("Employers")

        .update({

            companyName:
                companyName.trim(),

            industryType:
                industryType.trim(),

            companywebsite:
                companywebsite.trim(),

            companyDescription:
                companyDescription.trim()

        })

        .eq("employerId", id);


    if (updateError) {

        console.error(updateError);

        alert(

            "Failed to update employer:\n\n" +

            updateError.message

        );

        return;

    }


    alert(
        "✅ Employer updated successfully."
    );


    loadEmployers();

}


// ========================================
// REMOVE EMPLOYER
// ========================================

async function removeEmployer(id) {


    const confirmed = confirm(

        "Are you sure you want to remove this employer?"

    );


    if (!confirmed) {

        return;

    }


    const { error } = await client

        .from("Employers")

        .delete()

        .eq("employerId", id);


    if (error) {

        console.error(error);


        alert(

            "Could not remove employer.\n\n" +

            "The employer may be linked to another table.\n\n" +

            error.message

        );

        return;

    }


    alert(
        "✅ Employer removed successfully."
    );


    loadEmployers();

}


// ========================================
// PAGE LOAD
// ========================================

window.onload = function () {

    loadEmployers();

};