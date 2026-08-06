const supabaseUrl = "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey = "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client = supabase.createClient(

    supabaseUrl,

    supabaseKey

);

document.getElementById("profileForm")

    .addEventListener("submit", async function (event) {

        event.preventDefault();

        const userId = localStorage.getItem("userId");

        if (!userId) {

            alert("Please log in again.");

            window.location.href = "../IS Project.html";

            return;

        }

        document.getElementById("loader").style.display = "block";

        const firstName = document.getElementById("firstName").value;

        const lastName = document.getElementById("lastName").value;

        const email = document.getElementById("email").value;

        const phoneNumber = document.getElementById("phoneNumber").value;

        const location = document.getElementById("location").value;

        const educationLevel = document.getElementById("educationLevel").value;

        const skills = document.getElementById("skills").value;

        const experience = document.getElementById("experience").value;

        const { error } = await client

            .from("Job Seekers")

            .update({

                firstName: firstName,

                lastName: lastName,

                email: email,

                phoneNumber: phoneNumber,

                location: location,

                educationLevel: educationLevel,

                skills: skills,

                experience: experience

            })

            .eq("userId", userId);

        document.getElementById("loader").style.display = "none";

        if (error) {

            alert("❌ " + error.message);

            console.log(error);

            return;

        }

        alert("✅ Profile saved successfully!");

        location.reload();

    });