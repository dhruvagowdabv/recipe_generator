from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.shortcuts import render
import json
import google.generativeai as genai

# Configure Google API Key
GOOGLE_API_KEY = "AIzaSyDhlk8QanfBV_b2kNrJ7rUKF43Br3tjVdU"
genai.configure(api_key=GOOGLE_API_KEY)
model = genai.GenerativeModel(model_name="gemini-1.5-flash")

def home(request):
    """Render the home page with the recipe generator form."""
    return render(request, 'recipes/index.html')

@csrf_exempt  # Temporarily disable CSRF for testing; remove in production
def generate_recipe(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            # Extract user input
            ingredients = data.get("ingredients", "")
            dietary_restrictions = ", ".join(data.get("dietaryRestrictions", ["None"]))
            cuisine_type = data.get("cuisineType", "Any")
            meal_type = data.get("mealType", "Any")
            cooking_time = data.get("cookingTime", 30)
            skill_level = data.get("skillLevel", "Beginner")

            # Generate recipe prompt
            prompt_text = f"""
            Generate a personalized recipe.
            - Ingredients: {ingredients}
            - Dietary Restrictions: {dietary_restrictions}
            - Cuisine: {cuisine_type}
            - Meal Type: {meal_type}
            - Cooking Time: {cooking_time} minutes
            - Skill Level: {skill_level}

            Provide a clear recipe including instructions, ingredients, and steps.
            """

            response = model.generate_content(prompt_text)

            return JsonResponse({"recipe": response.text}, status=200)

        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON format"}, status=400)

    return JsonResponse({"error": "Invalid request method"}, status=405)
