# Alireza Safarzadeh · Data Scientist & BI Developer

[View my portfolio](https://alirezasafarzadeh1994.github.io/Curriculum-vitae/) · [Download my CV (PDF)](https://alirezasafarzadeh1994.github.io/Curriculum-vitae/assets/Alireza_Safarzadeh_DataScience_CV.pdf)

I build data warehouses, dashboards, and predictive models for banking and enterprise teams. This portfolio brings together nine projects, my professional experience, and research in reliability analytics and machine learning.

## Explore the portfolio

- **Interactive graphics** — Switch between the Lorenz attractor, a particle wave, and a rotating point cloud. Move the pointer over the graphic to change the view, or pause the animation. The site respects reduced-motion preferences.
- **[Selected projects](https://alirezasafarzadeh1994.github.io/Curriculum-vitae/#projects)** — Expand a project to see the methods and tools behind it. The churn and segmentation graphics show reported model scores. The banking trend is illustrative.
- **[Research](https://alirezasafarzadeh1994.github.io/Curriculum-vitae/#publications)** — Follow DOI and arXiv links to three publications.

## Preview locally

The site uses HTML, CSS, and JavaScript. With Python 3 installed, run these commands in a terminal.

```sh
git clone https://github.com/AlirezaSafarzadeh1994/Curriculum-vitae.git
cd Curriculum-vitae
python -m http.server 5173 --bind 127.0.0.1
```

Open [the local preview](http://127.0.0.1:5173/). No package installation or local build is required.

## Update the site

| File | What to edit |
| --- | --- |
| [index.html](index.html) | Profile, project descriptions, experience, skills, education, publications, and contact links |
| [styles.css](styles.css) | Light and dark themes, typography, and responsive layouts |
| [script.js](script.js) | Canvas animations, project graphics and scores, navigation, and theme controls |
| [assets/](assets/) | Downloadable CV, favicon, social preview, and local fonts with their licenses |

When changing a model score, update both the description in `index.html` and its graphic in `script.js`. When replacing the CV, keep the existing PDF filename or update the download links in both the site and this README.

## Deployment

Submit changes through a pull request targeting `main`. Once merged, the [GitHub Pages workflow](.github/workflows/jekyll-gh-pages.yml) builds the site with Jekyll and publishes it to the project URL. Check [deployment status](https://github.com/AlirezaSafarzadeh1994/Curriculum-vitae/actions/workflows/jekyll-gh-pages.yml) in GitHub Actions.
