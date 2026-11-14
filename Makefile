.SILENT:
REPORT_DIR=./rapport
PUML_DIR=$(REPORT_DIR)/uml
PUML_JAR=$(REPORT_DIR)/resources/plantuml-1.2026.10.jar

puml: $(PUML_DIR)/*.puml
	java -jar $(PUML_JAR) $(PUML_DIR)/*.puml -f svg

report: puml $(REPORT_DIR)/rapport.md
	cd $(REPORT_DIR) && \
	pandoc rapport.md -o rapport.pdf \
	       --from markdown --template resources/template-insa \
	       --listings --pdf-engine=xelatex --shift-heading-level-by=-1

clean:
	rm -f $(PUML_DIR)/*.svg
	rm -f $(REPORT_DIR)/*.pdf
