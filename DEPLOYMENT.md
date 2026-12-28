# GitHub Pages configuration

- Repository: `umlic/umlic.github.io`
- Homepage: https://umlic.github.io/
- FIM project: https://umlic.github.io/FIM/
- CPR project: https://umlic.github.io/papers/CPR/
- Publishing source: `main`, `/ (root)`

The site uses static HTML, CSS and JavaScript. No package installation or build step is required. Keep `.nojekyll` at the repository root and commit the site files directly at the root, without an enclosing archive folder.

The homepage lists 13 lab publications, including the FIM and CPR project pages. The live directory reads `data/papers.json`, including its categories and search aliases. A static fallback remains in `index.html`. Add new overview routes to `sitemap.xml` when creating them.

The FIM paper includes the full manuscript and appendix. Its hosted PDF is optimized for web delivery, retaining all 39 pages, text, links and page geometry. The project page links to the experimental implementation at https://github.com/yisak9101/FIM.

After changing `main`, check the `pages build and deployment` workflow, then verify the homepage, `/FIM/`, the paper download and publication links.

Validation before this publication: all local HTML resource links resolve, both JavaScript files pass syntax checks, and the optimized PDF preserves the text and page geometry of the original.
