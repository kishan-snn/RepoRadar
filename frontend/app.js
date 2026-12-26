const form = document.getElementById("search-form");
const resultsContainer = document.getElementById("results");

// 1.Load repo from repos.json to memory
let allRepos = [] ;
async function loadRepo(){
    const response = await fetch('./repos.json');
    allRepos = await response.json();
    console.log("loaded repos:", allRepos);
}
// 2. read and clean form input
function getFilter(){
    const DaysAgo = Number(document.getElementById("days-ago").value);
    const minStars = Number(document.getElementById("min-stars").value);
    const language = document.getElementById("language").value.trim().toLowerCase();
    const keywords = document.getElementById("keywords").value.split(" ").map(k => k.trim().toLowerCase()).filter(Boolean);
    return {DaysAgo, minStars, language, keywords};
}
// 3. filter repos based on form input
function filterRepos(repos, filter){
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate()- filter.DaysAgo);
    cutoff.setHours(0,0,0,0);
    return repos.filter((repo)=>{
        if (repo.stargazers_count < filter.minStars){
            return false;
        }

        if (new Date(repo.created_at) < cutoff){
            return false;
        }
        if (filter.language && (repo.language || "") !== filter.language){
            return false;
        }
        if (filter.keywords.length > 0) {
            const Text = `${repo.name} ${repo.description || ""}`.toLowerCase();
            const hasMatch = filter.keywords.some((k) => Text.includes(k));
            if (!hasMatch) {
                return false;
            }
        }
        return true;
    })
}
// 4. Render matching repos to the page
function renderRepos(repos){
    resultsContainer.innerHTML = "";
    if (repos.length === 0){
        resultsContainer.innerHTML = "<p>No matching repo found.</p>"
        return;
    }
    for (const repo of repos){
        const card = document.createElement("div");
        card.className = "repo-card";

        const repoUrl = repo.html_url || repo.url || "#";
        card.innerHTML =`
      <h3><a href="${repoUrl}" target="_blank" rel="noopener noreferrer">${repo.full_name || repo.name}</a></h3>
      <p>${repo.description || "No description."}</p>
      <small>★${repo.stargazers_count} | ${repo.language || "Unknown"} </small>
      `;
      resultsContainer.appendChild(card);

    }

}
// write everythin on submit
form.addEventListener("submit",(event)=>{
    event.preventDefault()
    const filters = getFilter();
    const matches = filterRepos(allRepos, filters);
    renderRepos(matches);
});
loadRepo();
    