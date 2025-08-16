document.addEventListener("DOMContentLoaded", function () {
    console.log("JavaScript is connected!");

    function getCSRFToken() {
        return document.querySelector('meta[name="csrf-token"]').getAttribute("content");
    }

    // Handle pill selection
    document.querySelectorAll(".pill-container").forEach((container) => {
        container.querySelectorAll(".pill").forEach((pill) => {
            pill.addEventListener("click", function () {
                container.querySelectorAll(".pill").forEach((p) => p.classList.remove("selected"));
                this.classList.add("selected");
            });
        });
    });

    // Handle form submission
    document.getElementById("recipeForm").addEventListener("submit", async function (e) {
        e.preventDefault();
        console.log("Form submitted!");

        const errorDiv = document.getElementById("error");
        errorDiv.textContent = "";

        const ingredients = document.getElementById("ingredients").value.trim();
        if (!ingredients) {
            errorDiv.textContent = "Please enter at least one ingredient.";
            return;
        }

        const dietaryRestrictions = Array.from(document.querySelectorAll("#dietaryRestrictions .pill.selected"))
            .map((pill) => pill.dataset.value);
        const cuisineType = document.querySelector("#cuisineType .pill.selected")?.dataset.value || "Any";
        const mealType = document.getElementById("mealType").value;
        const cookingTime = document.getElementById("cookingTime").value;
        const skillLevel = document.getElementById("skillLevel").value;

        console.log("Sending Data:", { ingredients, dietaryRestrictions, cuisineType, mealType, cookingTime, skillLevel });

        document.getElementById("loading").style.display = "flex";
        document.getElementById("recipeContent").innerHTML = "";

        try {
            const response = await fetch("/recipes/generate_recipe/", {
                
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCSRFToken(),
                },
                body: JSON.stringify({ ingredients, dietaryRestrictions, cuisineType, mealType, cookingTime, skillLevel }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            document.getElementById("loading").style.display = "none";

            if (data.recipe) {
                document.getElementById("recipeContent").innerHTML = `<pre>${data.recipe}</pre>`;
            } else {
                throw new Error("No recipe was generated");
            }
        } catch (error) {
            document.getElementById("loading").style.display = "none";
            document.getElementById("recipeContent").innerHTML = `<p class="error">Error: ${error.message}</p>`;
            console.error("Error details:", error);
        }
    });
});
