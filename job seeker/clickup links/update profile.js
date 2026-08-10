const supabaseUrl =
    "https://fcylzerkxyaiafcosgow.supabase.co";

const supabaseKey =
    "sb_publishable_IxqsWJGea3eeYQob8cdhWA_SKvBKX1w";

const client =
    supabase.createClient(
        supabaseUrl,
        supabaseKey
    );


// ========================================
// GET USER ID
// ========================================

const userId =
    localStorage.getItem("userId");


// ========================================
// CHECK LOGIN
// ========================================

if (!userId) {

    alert("Please log in again.");

    window.location.href =
        "../../IS Project.html";
}


// ========================================
// LOAD PROFILE
// ========================================

async function loadProfile() {

    console.log(
        "Loading profile for user:",
        userId
    );


    const {
        data,
        error
    } = await client

        .from("Job Seekers")

        .select("*")

        .eq("userId", userId)

        .maybeSingle();


    if (error) {

        console.error(
            "Profile loading error:",
            error
        );

        alert(
            "Could not load your profile.\n\n" +
            error.message
        );

        return;
    }


    if (!data) {

        alert(
            "No Job Seeker profile was found."
        );

        return;
    }


    console.log(
        "Profile:",
        data
    );


    // ========================================
    // PUT DATA INTO FORM
    // ========================================

    document.getElementById(
        "firstName"
    ).value =
        data.firstName || "";


    document.getElementById(
        "lastName"
    ).value =
        data.lastName || "";


    document.getElementById(
        "email"
    ).value =
        data.email || "";


    document.getElementById(
        "phoneNumber"
    ).value =
        data.phoneNumber || "";


    document.getElementById(
        "educationLevel"
    ).value =
        data.educationLevel || "";


    document.getElementById(
        "location"
    ).value =
        data.location || "";


    document.getElementById(
        "skills"
    ).value =
        data.skills || "";


    document.getElementById(
        "experience"
    ).value =
        data.experience || "";

}


// ========================================
// UPDATE PROFILE
// ========================================

document
    .getElementById("updateProfileForm")
    .addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();


            const button =
                document.getElementById(
                    "updateButton"
                );


            button.disabled = true;

            button.textContent =
                "Saving...";


            // ========================================
            // GET FORM DATA
            // ========================================

            const firstName =
                document.getElementById(
                    "firstName"
                ).value.trim();


            const lastName =
                document.getElementById(
                    "lastName"
                ).value.trim();


            const email =
                document.getElementById(
                    "email"
                ).value.trim();


            const phoneNumber =
                document.getElementById(
                    "phoneNumber"
                ).value.trim();


            const educationLevel =
                document.getElementById(
                    "educationLevel"
                ).value.trim();


            const location =
                document.getElementById(
                    "location"
                ).value.trim();


            const skills =
                document.getElementById(
                    "skills"
                ).value.trim();


            const experience =
                document.getElementById(
                    "experience"
                ).value.trim();


            // ========================================
            // UPDATE DATABASE
            // ========================================

            const {
                data,
                error
            } = await client

                .from("Job Seekers")

                .update({

                    firstName:
                        firstName,

                    lastName:
                        lastName,

                    email:
                        email,

                    phoneNumber:
                        phoneNumber,

                    educationLevel:
                        educationLevel,

                    location:
                        location,

                    skills:
                        skills,

                    experience:
                        experience

                })

                .eq("userId", userId)

                .select();


            // ========================================
            // ERROR
            // ========================================

            if (error) {

                console.error(
                    "Update error:",
                    error
                );

                alert(
                    "Failed to update profile.\n\n" +
                    error.message
                );

                button.disabled = false;

                button.textContent =
                    "Save Changes";

                return;
            }


            // ========================================
            // VERIFY UPDATE
            // ========================================

            if (
                !data ||
                data.length === 0
            ) {

                alert(
                    "Profile was not updated.\n\n" +
                    "Check your Supabase UPDATE policy."
                );

                button.disabled = false;

                button.textContent =
                    "Save Changes";

                return;
            }


            console.log(
                "Updated profile:",
                data
            );


            // ========================================
            // SUCCESS
            // ========================================

            alert(
                "✅ Profile updated successfully!"
            );


            button.disabled = false;

            button.textContent =
                "Save Changes";

        }
    );


// ========================================
// PAGE LOAD
// ========================================

window.addEventListener(
    "load",
    function() {

        loadProfile();

    }
);