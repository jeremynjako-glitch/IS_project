const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function loadDashboard() {

    // Get all users
    const { data: users, error: usersError } = await client
        .from("Users")
        .select("*");

    if (usersError) {
        console.error("Users error:", usersError);
        return;
    }

    // Get all job seekers
    const { data: seekers, error: seekersError } = await client
        .from("Job Seekers")
        .select("*");

    if (seekersError) {
        console.error("Job Seekers error:", seekersError);
    }

    // Get all employers
    const { data: employers, error: employersError } = await client
        .from("Employers")
        .select("*");

    if (employersError) {
        console.error("Employers error:", employersError);
    }

    // Get all applications
    const { data: applications, error: applicationsError } = await client
        .from("Job Application")
        .select("*");

    if (applicationsError) {
        console.error("Applications error:", applicationsError);
    }

    // Update the dashboard cards
    document.getElementById("total-users").textContent =
        users ? users.length : 0;

    document.getElementById("job-seekers").textContent =
        seekers ? seekers.length : 0;

    document.getElementById("employers").textContent =
        employers ? employers.length : 0;

    document.getElementById("applications").textContent =
        applications ? applications.length : 0;

    // Fill the users table
    const table = document.getElementById("users-table");

    table.innerHTML = "";

    users.forEach(user => {

        table.innerHTML += `
            <tr>
                <td>${user.userId}</td>
                <td>${user.email}</td>
                <td>${user.email}</td>
                <td>${user.role}</td>
            </tr>
        `;
    });
}

// Load everything when the page opens
loadDashboard();