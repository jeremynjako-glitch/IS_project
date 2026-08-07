const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(

    supabaseUrl,

    supabaseKey

);

function goTo(page) {

    window.location.href = page;

}

function logout() {

    localStorage.clear();

    window.location.href = "IS Project.html";

}

async function loadStats() {

    const seekerId = localStorage.getItem("seekerId");

    if (!seekerId) {

        alert("Please log in again.");

        window.location.href = "IS Project.html";

        return;

    }

    // Applications

    const { data: applications } = await client

        .from("Job Applications")

        .select("*")

        .eq("seekerId", seekerId);

    document.getElementById("applicationsCount").textContent =

        applications ? applications.length : 0;

    // Vacancies

    const { data: vacancies } = await client

        .from("vacancie")

        .select("*");

    document.getElementById("vacanciesCount").textContent =

        vacancies ? vacancies.length : 0;

    // Matches

    document.getElementById("matchesCount").textContent =

        vacancies ? vacancies.length : 0;

}

function searchJobs() {

    const title = document

        .getElementById("searchTitle")

        .value;

    const location = document

        .getElementById("searchLocation")

        .value;

    localStorage.setItem("searchTitle", title);

    localStorage.setItem("searchLocation", location);

    window.location.href =

        "clickup links/searchjobs.html";

}

window.onload = loadStats;