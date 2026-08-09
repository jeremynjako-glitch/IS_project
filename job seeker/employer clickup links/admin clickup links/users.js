const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";
const supabaseKey = "YOUR_SUPABASE_KEY";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

loadUsers();

async function loadUsers() {

    const { data, error } = await client
        .from("Users")
        .select("*");

    if (error) {
        console.log(error);
        return;
    }

    const table = document.getElementById("users-table");

    table.innerHTML = "";

    data.forEach(user => {

        table.innerHTML += `

        <tr>

            <td>${user.userId}</td>

            <td>${user.email}</td>

            <td>${user.role}</td>

        </tr>

        `;
    });
}