const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

document
    .getElementById("vacancyForm")
    .addEventListener(
        "submit",
        async function (event) {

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

                console.log(error);

                alert(error.message);

                return;
            }

            alert("Vacancy posted successfully!");

            window.location.href =
                "../employer dashboard.html";

        }
    );