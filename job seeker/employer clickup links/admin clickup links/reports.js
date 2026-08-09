const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadReports() {

    const { data: users } = await client
        .from("Users")
        .select("*");

    const { data: seekers } = await client
        .from("Job Seekers")
        .select("*");

    const { data: employers } = await client
        .from("Employers")
        .select("*");

    const { data: vacancies } = await client
        .from("vacancie")
        .select("*");

    const { data: applications } = await client
        .from("Job Applications")
        .select("*");

    document.getElementById("total-users").textContent =
        users ? users.length : 0;

    document.getElementById("job-seekers").textContent =
        seekers ? seekers.length : 0;

    document.getElementById("employers").textContent =
        employers ? employers.length : 0;

    document.getElementById("vacancies").textContent =
        vacancies ? vacancies.length : 0;

    document.getElementById("applications").textContent =
        applications ? applications.length : 0;
}

loadReports();