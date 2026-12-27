# RepoRadar

A simple web app for finding newly trending GitHub repos without scrolling through GitHub's Explore page every day.

You filter by how many days old a repo is, minimum stars, language, and keywords. If the dropdown presets aren't what you want, pick **Custom...** and type your own number. It also saves any repo you click in `localStorage` and dims it so you don't waste time clicking the same stuff twice after a reload.

## Screenshot

RepoRadar<img width="959" height="498" alt="Screenshot 2026-12-27 114354" src="https://github.com/user-attachments/assets/150e0339-2ca7-4546-8f62-1f6b708c5b44" />


## How to use it

1. Go to kishan-snn.github.io/RepoRadar/
2. Set the timeframe and star count (or pick **Custom...** to type your own; hit `Escape` or clear it and click outside to go back).
3. Add a language like `python` or some keywords if you want.
4. Click **scan**.
5. Click any repo title to open it on GitHub. It'll stay dimmed next time you load the page.

## AI usage 

Used Gemini to help debug a few JS bugs and generate the SVG favicon code. but no coding agent or CLI agent have been used, except that annoying GitHub copilot in VS code, that keep suggesting without asking, that i have clicked some times.

## Running it locally

```bash
git clone https://github.com/kishan-snn/RepoRadar.git
cd RepoRadar
