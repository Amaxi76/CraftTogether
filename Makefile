.SILENT:
REPORT_DIR=./report
PUML_DIR=$(REPORT_DIR)/uml
PUML_JAR=$(REPORT_DIR)/resources/plantuml-1.2026.10.jar
FRONTEND_DIR=./frontend/
BACKEND_DIR=./backend/

puml: $(PUML_DIR)/*.puml
	java -jar $(PUML_JAR) $(PUML_DIR)/*.puml -f svg

report: puml $(REPORT_DIR)/report.md
	cd $(REPORT_DIR) && \
	pandoc report.md -o report.pdf \
	       --from markdown --template resources/template-insa \
	       --listings --pdf-engine=xelatex --shift-heading-level-by=-1

install:
	cd $(FRONTEND_DIR) && npm ci
	cd $(BACKEND_DIR) && npm ci

clean:
	rm -f $(PUML_DIR)/*.svg
	rm -f $(REPORT_DIR)/*.pdf
	rm -rf $(FRONTEND_DIR)/node_modules
	rm -rf $(FRONTEND_DIR)/node_modules
