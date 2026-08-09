const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadVacancies() {

    const { data, error } = await client
        .from("vacancie")
        .select("*");

    if (error) {

        console.error(error);

        alert("Failed to load vacancies.");

        return;
    }

    const table = document.getElementById("vacancies-table");

    table.innerHTML = "";

    data.forEach(vacancy => {

        table.innerHTML += `

        <tr>

            <td>${vacancy.id}</td>

            <td>${vacancy.title}</td>

            <td>${vacancy.company}</td>

            <td>${vacancy.location}</td>

            <td>${vacancy.status}</td>

            <td>

                <button onclick="editVacancy(${vacancy.id})">
                    Edit
                </button>

                <button onclick="deleteVacancy(${vacancy.id})">
                    Delete
                </button>

            </td>

        </tr>

        `;
    });
}

async function editVacancy(id) {

    const { data: vacancy, error } = await client
        .from("vacancie")
        .select("*")
        .eq("id", id)
        .single();

    if (error) {

        console.error(error);

        alert("Vacancy not found.");

        return;
    }

    const newTitle = prompt(
        "Enter the job title:",
        vacancy.title
    );

    if (newTitle === null) return;

    const newCompany = prompt(
        "Enter the company:",
        vacancy.company
    );

    if (newCompany === null) return;

    const newLocation = prompt(
        "Enter the location:",
        vacancy.location
    );

    if (newLocation === null) return;

    const newStatus = prompt(
        "Enter the status (Open or Closed):",
        vacancy.status
    );

    if (newStatus === null) return;

    const { error: updateError } = await client
        .from("vacancie")
        .update({
            title: newTitle,
            company: newCompany,
            location: newLocation,
            status: newStatus
        })
        .eq("id", id);

    if (updateError) {

        console.error(updateError);

        alert("Failed to update vacancy.");

        return;
    }

    alert("Vacancy updated successfully.");

    loadVacancies();
}

async function deleteVacancy(id) {

    const answer = confirm(
        "Are you sure you want to delete this vacancy?"
    );

    if (!answer) return;

    const { error } = await client
        .from("vacancie")
        .delete()
        .eq("id", id);

    if (error) {

        console.error(error);

        alert("Failed to delete vacancy.");

        return;
    }

    alert("Vacancy deleted successfully.");

    loadVacancies();
}

loadVacancies();