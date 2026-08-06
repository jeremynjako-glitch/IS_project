const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

// LOAD STATISTICS

async function loadStats() {

    const { data: users } = await client
        .from("Users")
        .select("*");

    const { data: vacancies } = await client
        .from("vacancie")
        .select("*");

    const { data: applications } = await client
        .from("Job Applications")
        .select("*");

    const { data: accepted } = await client
        .from("Job Applications")
        .select("*")
        .eq("applicationStatus", "Accepted");

    document.getElementById("total-users").textContent =
        users ? users.length : 0;

    document.getElementById("total-vacancies").textContent =
        vacancies ? vacancies.length : 0;

    document.getElementById("total-applications").textContent =
        applications ? applications.length : 0;

    document.getElementById("accepted-applications").textContent =
        accepted ? accepted.length : 0;
}

// LOAD USERS

async function loadUsers() {

    const box = document.getElementById("content-box");

    box.innerHTML = "<h2>Loading users...</h2>";

    const { data, error } = await client

        .from("Users")

        .select("*");

    if (error) {

        box.innerHTML = error.message;

        return;
    }

    box.innerHTML = "";

    data.forEach(user => {

        box.innerHTML += `

            <div class="card">

                <h3>${user.email}</h3>

                <p><strong>Role:</strong> ${user.role}</p>

            </div>

        `;

    });

}

// LOAD VACANCIES

async function loadVacancies() {

    const box = document.getElementById("content-box");

    box.innerHTML = "<h2>Loading vacancies...</h2>";

    const { data, error } = await client

        .from("vacancie")

        .select("*");

    if (error) {

        box.innerHTML = error.message;

        return;

    }

    box.innerHTML = "";

    data.forEach(job => {

        box.innerHTML += `

            <div class="card">

                <h3>${job.title}</h3>

                <p><strong>Company:</strong> ${job.company}</p>

                <p><strong>Location:</strong> ${job.location}</p>

                <p><strong>Status:</strong> ${job.status}</p>

                <button onclick="editVacancy(${job.id})">

                    ✏️ Edit

                </button>

                <button onclick="deleteVacancy(${job.id})">

                    🗑️ Delete

                </button>

            </div>

        `;

    });

}

// EDIT VACANCY

async function editVacancy(id) {

    const newTitle = prompt(
        "Enter the new title:"
    );

    if (!newTitle) return;

    const newCompany = prompt(
        "Enter the new company:"
    );

    if (!newCompany) return;

    const newLocation = prompt(
        "Enter the new location:"
    );

    if (!newLocation) return;

    const newStatus = prompt(
        "Enter the status (Open or Closed):"
    );

    if (!newStatus) return;

    const { error } = await client

        .from("vacancie")

        .update({

            title: newTitle,

            company: newCompany,

            location: newLocation,

            status: newStatus

        })

        .eq("id", id);

    if (error) {

        alert(error.message);

        return;

    }

    alert("✅ Vacancy updated successfully!");

    loadVacancies();

}

// DELETE VACANCY

async function deleteVacancy(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this vacancy?"
    );

    if (!confirmed) {

        return;

    }

    const { error } = await client

        .from("vacancie")

        .delete()

        .eq("id", id);

    if (error) {

        alert(error.message);

        console.log(error);

        return;

    }

    alert("✅ Vacancy deleted successfully!");

    loadVacancies();

}

// PAGE LOAD

window.onload = function () {

    loadStats();

};