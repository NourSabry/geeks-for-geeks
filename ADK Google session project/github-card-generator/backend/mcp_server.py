from mcp.server.fastmcp import FastMCP
import httpx
import os
import json
from google import genai
from jinja2 import Template
from dotenv import load_dotenv

load_dotenv()

mcp = FastMCP("GitHubDevCard")

# Initialize Gemini Client
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

@mcp.tool()
async def scrape_github(username: str) -> dict:
    """Fetch GitHub user data and top repos."""
    headers = {}
    github_token = os.getenv("GITHUB_TOKEN")
    if github_token:
        headers["Authorization"] = f"token {github_token}"
    
    async with httpx.AsyncClient(headers=headers) as client:
        # Get User Info
        user_resp = await client.get(f"https://api.github.com/users/{username}")
        if user_resp.status_code != 200:
            return {"error": f"User {username} not found"}
        user_data = user_resp.json()

        # Get Repos
        repos_resp = await client.get(f"https://api.github.com/users/{username}/repos?sort=updated&per_page=100")
        repos_data = repos_resp.json() if repos_resp.status_code == 200 else []

    # Sort by stars and get top 6
    top_repos = sorted(repos_data, key=lambda x: x.get("stargazers_count", 0), reverse=True)[:6]
    
    # Simple language aggregation
    languages = {}
    for repo in repos_data:
        lang = repo.get("language")
        if lang:
            languages[lang] = languages.get(lang, 0) + 1
    
    sorted_langs = sorted(languages.items(), key=lambda x: x[1], reverse=True)

    return {
        "name": user_data.get("name") or username,
        "avatar_url": user_data.get("avatar_url"),
        "bio": user_data.get("bio"),
        "location": user_data.get("location"),
        "public_repos": user_data.get("public_repos"),
        "followers": user_data.get("followers"),
        "top_repos": [
            {
                "name": r["name"],
                "stars": r["stargazers_count"],
                "language": r["language"],
                "description": r["description"]
            } for r in top_repos
        ],
        "most_used_languages": [l[0] for l in sorted_langs[:5]]
    }

@mcp.tool()
async def analyze_profile(github_data: dict) -> dict:
    """Analyze GitHub profile using Gemini 2.0 Flash."""
    if not client:
        return {"error": "GEMINI_API_KEY not set"}

    prompt = f"""
    Analyze this GitHub profile data and return a JSON object:
    {json.dumps(github_data)}

    Return exactly this JSON format:
    {{
      "developer_vibe": "one sentence personality",
      "top_skills": ["skill1", "skill2", "skill3"],
      "fun_fact": "something clever inferred from repos",
      "card_theme": "hacker" | "builder" | "researcher" | "designer" | "open-source-hero"
    }}
    """
    
    response = client.models.generate_content(
        model="gemini-3-flash-preview",
        contents=prompt,
        config={
            'response_mime_type': 'application/json',
        }
    )
    
    return json.loads(response.text)

@mcp.tool()
async def generate_card_html(username: str, github_data: dict, analysis: dict) -> str:
    """Generate a self-contained HTML card string."""
    template_str = """
    <div class="card {{ theme }}">
        <style>
            .card { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; border-radius: 15px; width: 400px; color: white; }
            .hacker { background: #0d1117; border: 1px solid #238636; }
            .builder { background: #f6f8fa; color: #24292f; border: 1px solid #d0d7de; }
            .researcher { background: #030637; border: 1px solid #7c00ad; }
            .designer { background: #fff5f5; color: #ff4d4d; border: 1px solid #ff4d4d; }
            .open-source-hero { background: #f0f9ff; color: #0366d6; border: 1px solid #0366d6; }
            
            .header { display: flex; align-items: center; gap: 15px; }
            .avatar { width: 60px; height: 60px; border-radius: 50%; }
            .badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 0.8em; margin: 2px; background: rgba(255,255,255,0.2); }
            .builder .badge { background: rgba(0,0,0,0.1); }
            .repos { margin-top: 15px; font-size: 0.9em; }
            .repo-item { margin-bottom: 5px; }
        </style>
        <div class="header">
            <img src="{{ avatar_url }}" class="avatar">
            <div>
                <h2 style="margin:0">{{ name }}</h2>
                <p style="margin:5px 0; font-size:0.9em; opacity:0.8">@{{ username }}</p>
            </div>
        </div>
        <p><i>{{ vibe }}</i></p>
        <div>
            {% for skill in skills %}
                <span class="badge">{{ skill }}</span>
            {% endfor %}
        </div>
        <div class="repos">
            <strong>Stats:</strong> {{ repo_count }} Repos • {{ followers }} Followers<br>
            <strong>Top Projects:</strong>
            <ul>
                {% for repo in top_repos %}
                    <li class="repo-item">{{ repo.name }} (⭐{{ repo.stars }})</li>
                {% endfor %}
            </ul>
        </div>
        <p style="font-size:0.8em; opacity:0.7">Fact: {{ fun_fact }}</p>
    </div>
    """
    
    template = Template(template_str)
    return template.render(
        theme=analysis.get("card_theme", "hacker"),
        avatar_url=github_data.get("avatar_url"),
        name=github_data.get("name"),
        username=username,
        vibe=analysis.get("developer_vibe"),
        skills=analysis.get("top_skills", []),
        repo_count=github_data.get("public_repos"),
        followers=github_data.get("followers"),
        top_repos=github_data.get("top_repos", [])[:3],
        fun_fact=analysis.get("fun_fact")
    )

@mcp.tool()
async def save_card(username: str, html: str) -> str:
    """Save the HTML to static/cards/{username}.html."""
    file_path = f"static/cards/{username}.html"
    os.makedirs(os.path.dirname(file_path), exist_ok=True)
    with open(file_path, "w") as f:
        f.write(html)
    return f"/static/cards/{username}.html"

if __name__ == "__main__":
    mcp.run()
