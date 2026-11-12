#!/usr/bin/bash

pandoc rapport.md -o rapport.pdf --from markdown --template template-insa --listings --pdf-engine=xelatex --shift-heading-level-by=-1