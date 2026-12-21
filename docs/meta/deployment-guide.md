# Deployment guide

Build preview from a reviewed commit with the checked-in MkDocs config.
A preview uses its own URL and does not change the public GitHub Pages
site. Validate at least the home page, first-plugin lab, local file
assets, search and links from API/GLW pages.

The repository's GitHub Actions workflow builds and deploys from master.
Use a review branch and a pull request. Run the
[docs gate](../tests/README.md) before merging. Do not mix publication
from an independently managed `gh-pages` branch with Actions unless the
repository owner explicitly changes the deployment model.

After deployment, check the production URL against the intended commit.
If a regression is found, revert the relevant source change and validate
the published result rather than overwriting history.
