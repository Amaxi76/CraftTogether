#!/usr/bin/bash
rm uml/*.pdf uml/*.svg

java -jar ./resources/plantuml-1.2026.10.jar ./uml/*.puml -f svg

pandoc rapport.md -o rapport.pdf --from markdown --template ./resources/template-insa --listings --pdf-engine=xelatex --shift-heading-level-by=-1
