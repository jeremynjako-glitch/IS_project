const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

const userId = localStorage.getItem("userId");

async function loadProfile() {

    const { data, error } = await client

        .from("Employers")

        .select("*")

        .eq("userId", userId)

        .limit(1)

        .maybeSingle();

    if (error) {

        console.log("Load Error:", error);

        alert(error.message);

        return;
    }

    if (!data) {

        alert("No profile found. Please create a profile first.");

        window.location.href = "create profile.html";

        return;
    }

    document.getElementById("companyName").value =
        data.companyName || "";

    document.getElementById("industryType").value =
        data.industryType || "";

    document.getElementById("companywebsite").value =
        data.companywebsite || "";

    document.getElementById("companyDescription").value =
        data.companyDescription || "";
}

loadProfile();

document
    .getElementById("updateForm")
    .addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const companyName =
                document.getElementById("companyName").value;

            const industryType =
                document.getElementById("industryType").value;

            const companywebsite =
                document.getElementById("companywebsite").value;

            const companyDescription =
                document.getElementById("companyDescription").value;

            const { error } = await client

                .from("Employers")

                .update({

                    companyName: companyName,

                    industryType: industryType,

                    companywebsite: companywebsite,

                    companyDescription: companyDescription

                })

                .eq("userId", userId);

            if (error) {

                console.log("Update Error:", error);

                alert(error.message);

                return;
            }

            alert("Profile updated successfully!");

            window.location.href = "../employer dashboard.html";

        }
    );