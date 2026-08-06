const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

document.getElementById("vacancyForm")
    .addEventListener("submit", async function (event) {

        event.preventDefault();

        const title =
            document.getElementById("title").value;

        const company =
            document.getElementById("company").value;

        const location =
            document.getElementById("location").value;

        const status =
            document.getElementById("status").value;

        const { error } = await client

            .from("vacancie")

            .insert([

                {

                    title: title,

                    company: company,

                    location: location,

                    status: status

                }

            ]);

        if (error) {

            alert(error.message);

            console.log(error);

            return;

        }

        alert("✅ Vacancy created successfully!");

        document.getElementById("vacancyForm").reset();

    });