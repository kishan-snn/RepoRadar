import requests
import json
import os
from datetime import datetime, timedelta

with open("config.json", "r", encoding="utf-8") as f:
    config = json.load(f)

since = (datetime.now() - timedelta(days = config["days_ago"])).strftime("%Y-%m-%d")
url = "https://api.github.com/search/repositories"
params = {
    "q": f"created:>{since} stars:>={config['min_stars']}",
    "sort": "stars",
    "order": "desc",
    "per_page": 100
}

headers = {
    "accept": "application/vnd.github+json",
    "user-agent": "RepoRadar"
}
token = os.getenv("GITHUB_TOKEN")
if token: 
    headers["Authorization"] = f"Bearer {token}"

response =requests.get(url, params=params, headers=headers, timeout=30)
data = response.json()
repos = data.get("items", [])

print("status", response.status_code)
print('query sent', params['q'])
print("repos returned", len(repos))

formatted_repos = []

for repo in repos:
    formatted_repos.append({
        "name" : repo["name"],
        "full_name" : repo["full_name"],
        "url" : repo["html_url"],
        "description" : repo.get("description"),
        "stargazers_count" : repo["stargazers_count"],
        "language" : repo.get("language"),
        "created_at" : repo["created_at"],
    })

os.makedirs("frontend", exist_ok = True)
with open("frontend/repos.json", 'w', encoding="utf-8") as f:
    json.dump(formatted_repos, f, indent=2)
