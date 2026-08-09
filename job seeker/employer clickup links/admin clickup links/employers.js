const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadEmployers() {

    const { data, error } = await client
        .from("Employers")
        .select("*");

    if (error) {

        console.error(error);

        alert("Failed to load employers.");

        return;
    }

    const table = document.getElementById("employers-table");

    table.innerHTML = "";

    data.forEach(employer => {

        table.innerHTML += `

        <tr>

            <td>${employer.employerId}</td>

            <td>${employer.userId}</td>

            <td>${employer.companyName}</td>

            <td>${employer.industryType}</td>

            <td>${employer.companywebsite}</td>

            <td>${employer.companyDescription}</td>

            <td>

                <button onclick="editEmployer(${employer.employerId})">
                    Edit
                </button>

                <button onclick="deleteEmployer(${employer.employerId})">
                    Delete
                </button>

            </td>

        </tr>

        `;
    });
}

async function editEmployer(id) {

    const newCompany = prompt("Enter company name:");

    if (newCompany === null) return;

    const newIndustry = prompt("Enter industry:");

    if (newIndustry === null) return;

    const { error } = await client
        .from("Employers")
        .update({
            companyName: newCompany,
            industryType: newIndustry
        })
        .eq("employerId", id);

    if (error) {

        console.error(error);

        alert("Failed to update employer.");

        return;
    }

    alert("Employer updated successfully.");

    loadEmployers();
}

async function deleteEmployer(id) {

    const answer = confirm(
        "Are you sure you want to delete this employer?"
    );

    if (!answer) return;

    const { error } = await client
        .from("Employers")
        .delete()
        .eq("employerId", id);

    if (error) {

        console.error(error);

        alert("Failed to delete employer.");

        return;
    }

    alert("Employer deleted successfully.");

    loadEmployers();
}

loadEmployers();