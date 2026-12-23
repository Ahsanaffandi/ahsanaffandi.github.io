# Ahsan Affandi portfolio website

This folder is the whole website. Nothing else is needed to run it.

| File | What it is |
|---|---|
| `index.html` | About page (the home page), first tab |
| `infrastructure-projects.html` | Infrastructure Projects, second tab |
| `ai-automations.html` | AI Automations, third tab |
| `thermal-energy-storage.html` | Thermal Energy Storage, fourth tab |
| `assets` folder | Every picture used on the site |
| `css/style.css` | Colours, fonts, layout and the look of the animations |
| `js/site.js` | Runs the animations (tab changes and the slide-in while scrolling) |
| `favicon.svg` | The small "AA" icon shown in the browser tab |

To preview the site on your computer, double-click `index.html`.

## Part 1: Put it online (one time, about 10 minutes)

1. Go to **github.com/signup** and create a free account with your personal email. Pick the username carefully: it becomes part of your website address.
2. Click the **+** at the top right, then **New repository**.
3. In **Repository name**, type your username followed by `.github.io`. For example, if your username is `ahsanaffandi`, type `ahsanaffandi.github.io`.
4. Leave it set to **Public** and click **Create repository**.
5. On the next page, click the link **uploading an existing file**.
6. Open this `website` folder on your computer, select everything inside it (Ctrl+A), and drag it all into the upload box in the browser. Wait until every file has finished uploading.
7. Click **Commit changes**.
8. Wait a minute or two, then open `https://YOUR-USERNAME.github.io` in your browser. That is your website.

If the site does not appear after a few minutes: in the repository, go to **Settings**, then **Pages**. Under **Build and deployment**, set **Source** to "Deploy from a branch", choose the branch `main` and the folder `/ (root)`, and click **Save**.

Upload only what is inside this `website` folder. Do not upload the other files in your portfolio folder (resume, reports, company documents).

## Part 2: Making changes later

### The easy way: ask Claude

Open the `portfolio` folder in VS Code, and tell Claude what you want changed (for example, "add a new project to the Infrastructure page" or "update my job title"). Then upload to GitHub the same way as step 6 above: open this `website` folder, select everything inside it (Ctrl+A), and on your repository's main page click **Add file**, then **Upload files**, drag it all in, and click **Commit changes**. Files with the same name are replaced, so uploading everything is always safe.

### Changing words yourself, on GitHub

1. In your repository on github.com, click the page you want to change (for example `index.html`).
2. Click the pencil icon at the top right of the file.
3. Find the words you want to change and type over them. Each part of the page is labelled with a note such as `SECTION: Contact` or `PROJECT: 234 Simcoe` to help you find it. You can also press Ctrl+F to search.
4. Change only the words. Leave anything inside `<` and `>` as it is.
5. Click **Commit changes**. The live site updates in a minute or two.

### Swapping a picture

1. Save your new picture as a `.jpg` with exactly the same file name as the one it replaces (for example `ahsan.jpg` for your portrait). The names are listed in the `assets` folder.
2. In your repository, open the `assets` folder, click **Add file**, then **Upload files**, drag the picture in, and click **Commit changes**.

If the old version still shows after a few minutes, press Ctrl+F5 to force your browser to reload.

### Changing the colours

The colours are listed once, at the very top of `css/style.css`, under the note `THEME COLOURS`. Changing a value there changes it across the whole site. `--olive` is the dark green of the banners and footer and `--accent` is the gold.

### Changing or removing the animations

- The speed and distance of every animation is set at the end of `css/style.css`, under the note `MOTION`. Times are in seconds, so `.9s` is 0.9 seconds.
- In the pages, any tag that contains `data-reveal` slides into view while scrolling: from below by default, or from the side with `data-reveal="left"` or `data-reveal="right"`. Keep that word when you copy a block, or delete it from a tag to make that part stay still.
- On the AI Automations page, the two numbers in the comparison box count up while their bars fill. In `ai-automations.html`, `data-count-seconds` sets how long each one takes and `data-count-to` sets the number it counts to.
- To remove all animation, delete the `MOTION` part of `css/style.css` and the file `js/site.js`. The pages work the same without them.
- Layout changes that apply only to phones are in `css/style.css` under the note `PHONES`.

## Keeping it out of Google

Every page carries an instruction telling search engines not to list it, so the site should not come up in Google or Bing. People can reach it only if they have the link.

Two things to know:

- This hides the site from search results. It is not a password. Anyone who has the link can open it and can pass the link on.
- The free GitHub plan requires the repository to be public, so the files are also visible on github.com to anyone who looks up your GitHub username.

If you ever want the site to be searchable, delete the line containing `name="robots"` near the top of each of the four `.html` files.

## Cost

Everything here is free: a GitHub account, a public repository, and the `github.io` web address. No payment card is needed and nothing on the site uses a paid service. The only thing that would cost money is buying your own domain name (such as `ahsanaffandi.com`), which is optional and not needed.
