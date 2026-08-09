const { data } = await client
    .from("Vacancie")
    .select("*");

const table = document.getElementById("vacancies-table");

data.forEach(job => {

    table.innerHTML += `

    <tr>

        <td>${job.id}</td>

        <td>${job.title}</td>

        <td>${job.company}</td>

        <td>${job.location}</td>

    </tr>

    `;
});