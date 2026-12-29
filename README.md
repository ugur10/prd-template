# Brief

Write a product brief, set a measurable goal and preview the plan your team will see.

**[Download Brief.html ↓](https://github.com/ugur10/prd-template/releases/download/brief-1.0.0/Brief.html)** · [Markdown template](PRD_TEMPLATE.md) · [Full example](EXAMPLE_PRD.md)

[![Changing the adoption target from 40% to 75%, switching the cover to Aurora and previewing the brief](docs/demo.gif)](https://github.com/ugur10/prd-template/releases/download/brief-1.0.0/Brief.html)

Open the downloaded file in your browser. Try the Smart Trading Alerts example or choose **Brief → New brief**. Edit the text directly and click a dot to set the target.

**Preview** brings scope, milestones and risks together. **Export** copies or downloads Markdown and lets you print to PDF.

Drafts stay in your browser. Export a copy before moving the file, switching devices or clearing browser data.

<details>
<summary>Run from source</summary>

Open `index.html` with the other files beside it. To bundle everything into `Brief.html`, run `go run build.go` with Go 1.22 or newer.

Run `node --check brief.js` and `go vet build.go`. With Python 3.10+ and Playwright installed, run `python -m playwright install chromium` and `python tests/brief.py Brief.html`.

</details>
