// Build a self-contained local editor with no runtime network dependencies.
package main

import (
	"encoding/base64"
	"fmt"
	"os"
	"strings"
)

func read(path string) string {
	b, err := os.ReadFile(path)
	if err != nil {
		panic(err)
	}
	return string(b)
}

func replace(s, mark, value string) string {
	if strings.Count(s, mark) != 1 {
		panic("expected one occurrence of " + mark)
	}
	return strings.Replace(s, mark, value, 1)
}

func main() {
	html := read("index.html")
	style := read("brief.css")
	image := "data:image/svg+xml;base64," + base64.StdEncoding.EncodeToString([]byte(read("dusk.svg")))
	style = replace(style, "url(dusk.svg)", "url("+image+")")
	html = replace(html, `<link rel="stylesheet" href="type.css" />`, "<style>\n"+read("type.css")+"\n</style>")
	html = replace(html, `<link rel="stylesheet" href="brief.css" />`, "<style>\n"+style+"\n</style>")
	html = replace(html, `<script defer src="brief.js"></script>`, "")
	html = replace(html, "</body>", "<script>\n"+read("brief.js")+"\n</script>\n</body>")
	if err := os.WriteFile("Brief.html", []byte(html), 0644); err != nil {
		panic(err)
	}
	fmt.Println("Wrote Brief.html")
}
