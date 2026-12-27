const form = document.getElementById("search-form");
const resultsContainer = document.getElementById("results");
const daysSelect = document.getElementById("days-ago");
const daysCustom = document.getElementById("days-ago-custom");
const starsSelect = document.getElementById("min-stars");
const starCustom = document.getElementById("min-stars-custom");

function setupCustomToggle(selectEl, inputEl){
    selectEl.addEventListener("change", () => {
        if (selectEl.value === "custom") {
            selectEl.hidden = true;
            inputEl.hidden = false;
            inputEl.focus();
        }
    });

    inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            inputEl.hidden = true;
            inputEl.value = "";
            selectEl.hidden = false;
            selectEl.selectedIndex = 1;
        }
    });

    inputEl.addEventListener("blur", () => {
        if (inputEl.value.trim() === "") {
            selectEl.hidden = false;
            inputEl.hidden = true;
            selectEl.selectedIndex = 1;
        }
    });
}
setupCustomToggle(daysSelect,daysCustom);
setupCustomToggle(starsSelect, starCustom);

// 1.Load repo from repos.json to memory
const SEEN_KEY = "reporadar_seen";

function getSeen(){
    try{
        return new Set(JSON.parse(localStorage.getItem(SEEN_KEY)) || []);
    } catch{
        return new Set();
    }
}
function saveSeen(seenSet){
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seenSet]));
}
function markSeen(repoId){
    const seen = getSeen();
    seen.add(repoId);
    saveSeen(seen);
}
let allRepos = [] ;
async function loadRepo(){
    const response = await fetch('./repos.json');
    allRepos = await response.json();
    console.log("loaded repos:", allRepos);
}
// 2. read and clean form input
function getFilter(){
    const DaysAgo = daysSelect.value === "custom"
        ? Number(daysCustom.value)
        : Number(daysSelect.value);
    const minStars = starsSelect.value === "custom"
        ? Number(starCustom.value)
        : Number(starsSelect.value);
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
        if (filter.language && !(repo.language || "").toLowerCase().includes(filter.language)) {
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
    const seen = getSeen();
    for (const repo of repos){
        const card = document.createElement("div");
        card.className = "repo-card";
        const repoId = repo.id || repo.full_name || repo.name;
        if (seen.has(repoId)){
            card.classList.add("seen");
        }

        const repoUrl = repo.html_url || repo.url || "#";
        card.innerHTML =`
      <h3><a href="${repoUrl}" target="_blank" rel="noopener noreferrer">${repo.full_name || repo.name}</a></h3>
      <p>${repo.description || "No description."}</p>
      <small>★${repo.stargazers_count} | ${repo.language || "Unknown"} </small>
      `;
      card.querySelector("a").addEventListener("click", () => {
        markSeen(repoId);
        card.classList.add("seen");
      });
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
    