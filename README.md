# <img src="docs/mark.svg" width="34" height="34" align="center" alt="">  Brief

Turn a product idea into a one-page brief with a measurable goal, milestones and risks.

**[Download Brief.html ↓](https://github.com/ugur10/prd-template/releases/download/brief-1.0.0/Brief.html)** · [Markdown template](PRD_TEMPLATE.md)

[![Changing the adoption target from 40% to 75%, switching the cover to Aurora and previewing the brief](docs/demo.gif)](https://github.com/ugur10/prd-template/releases/download/brief-1.0.0/Brief.html)

<details>
<summary>Usage and local setup</summary>

Open the downloaded file in a browser. Edit the example or choose **Brief → New brief**. Click a dot to set your target. Preview the result and export Markdown or print to PDF.

Drafts stay in your browser. Export a copy before moving the file, changing devices or clearing browser data.

[Full example](EXAMPLE_PRD.md)

Open `index.html` with the other files beside it. To bundle everything into `Brief.html`, run `go run build.go` with Go 1.22 or newer.

Run `node --check brief.js` and `go vet build.go`. With Python 3.10+ and Playwright installed, run `python -m playwright install chromium` and `python tests/brief.py Brief.html`.

</details>
