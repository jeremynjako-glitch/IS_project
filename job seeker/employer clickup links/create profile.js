const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

document
    .getElementById("profileForm")
    .addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const userId = localStorage.getItem("userId");

            const companyName =
                document.getElementById("companyName").value;

            const industryType =
                document.getElementById("industryType").value;

            const companywebsite =
                document.getElementById("companywebsite").value;

            const companyDescription =
                document.getElementById(
                    "companyDescription"
                ).value;

            const { data, error } = await client

                .from("Employers")

                .insert([

                    {
                        userId: userId,
                        companyName: companyName,
                        industryType: industryType,
                        companywebsite: companywebsite,
                        companyDescription: companyDescription
                    }

                ]);

            if (error) {

                console.log(error);

                alert(error.message);

                return;
            }

            alert("Profile created successfully!");

            window.location.href =
                "../employer dashboard.html";

        }
    );