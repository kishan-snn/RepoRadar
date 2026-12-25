import requests
import json
from datetime import datetime, timedelta

with open("config.json", "r", encoding="utf-8") as f:
    config = json.load(f)
with open("seen.json", "r", encoding="utf-8") as f:
    seen=set(json.load(f))
since = (datetime.now() - timedelta(days = config["days_ago"])).strftime("%Y-%m-%d")
url = "https://api.github.com/search/repositories"
params = {
    "q": f"created:>{since} stars:>={config['min_stars']}",
    "sort": "stars",
    "order": "desc",
}

response =requests.get(url, params=params)
data = response.json()
repos = data.get("items", [])
print("status", response.status_code)
print('query sent', params['q'])
print("repos returned", len(repos))
for repo in repos:
    repo_id = str(repo["id"])
    if repo_id in seen:
        continue
    text = f"{repo["name"]} {repo.get("description") or ''} {' ' .join(repo.get("topics", []))}".lower()
    if any(k.lower()in text for k in config["keywords"]):
        print(repo["full_name"], repo["stargazers_count"], repo["html_url"])
        seen.add(repo_id)
with open("seen.json", "w", encoding="utf-8") as f:
    json.dump(list(seen), f, indent= 2)


