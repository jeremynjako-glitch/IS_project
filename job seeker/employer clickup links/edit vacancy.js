const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadVacancies() {

    const { data: vacancies, error } = await client

        .from("vacancie")

        .select("*");

    if (error) {

        console.log(error);

        alert(error.message);

        return;
    }

    const table = document.getElementById("vacancyTable");

    table.innerHTML = "";

    vacancies.forEach(vacancy => {

        const row = document.createElement("tr");

        row.innerHTML = `

            <td>

                <input type="text"
                       id="title-${vacancy.id}"
                       value="${vacancy.title}">

            </td>

            <td>

                <input type="text"
                       id="company-${vacancy.id}"
                       value="${vacancy.company}">

            </td>

            <td>

                <input type="text"
                       id="location-${vacancy.id}"
                       value="${vacancy.location}">

            </td>

            <td>

                <select id="status-${vacancy.id}">

                    <option value="Open"
                        ${vacancy.status === "Open" ? "selected" : ""}>
                        Open
                    </option>

                    <option value="Closed"
                        ${vacancy.status === "Closed" ? "selected" : ""}>
                        Closed
                    </option>

                </select>

            </td>

           <td>

    <button onclick="updateVacancy(${vacancy.id})">

        Save

    </button>

    <button onclick="deleteVacancy(${vacancy.id})">

        Delete

    </button>

</td>

        `;

        table.appendChild(row);

    });

}

async function updateVacancy(id) {

    const title =
        document.getElementById(`title-${id}`).value;

    const company =
        document.getElementById(`company-${id}`).value;

    const location =
        document.getElementById(`location-${id}`).value;

    const status =
        document.getElementById(`status-${id}`).value;

    const { error } = await client

        .from("vacancie")

        .update({

            title: title,
            company: company,
            location: location,
            status: status

        })

        .eq("id", id);

    if (error) {

        console.log(error);

        alert(error.message);

        return;
    }

    alert("Vacancy updated successfully!");

}

async function deleteVacancy(id) {

    const confirmDelete = confirm(

        "Are you sure you want to delete this vacancy?"

    );

    if (!confirmDelete) {

        return;

    }

    const { error } = await client

        .from("vacancie")

        .delete()

        .eq("id", id);

    if (error) {

        console.log(error);

        alert(error.message);

        return;

    }

    alert("Vacancy deleted successfully!");

    loadVacancies();

}
loadVacancies();