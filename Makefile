.SILENT:
REPORT_DIR=./report
PUML_DIR=$(REPORT_DIR)/uml
PUML_JAR=$(REPORT_DIR)/resources/plantuml-1.2026.10.jar
BACKEND_DIR=./backend
FRONTEND_DIR=./frontend
ZIP_FILE?=../craft-together.zip

puml: $(PUML_DIR)/*.puml
	java -jar $(PUML_JAR) $(PUML_DIR)/*.puml -f svg

report: puml $(REPORT_DIR)/report.md
	cd $(REPORT_DIR) && \
	pandoc report.md -o report.pdf \
	       --from markdown --template resources/template-insa \
	       --listings --pdf-engine=xelatex --shift-heading-level-by=-1

install:
	cd $(BACKEND_DIR) && npm ci
	cd $(FRONTEND_DIR) && npm ci

env:
	cp $(BACKEND_DIR)/.env.example $(BACKEND_DIR)/.env
	cp $(FRONTEND_DIR)/.env.example $(FRONTEND_DIR)/.env

setup: install env

clean:
	rm -f $(PUML_DIR)/*.svg $(REPORT_DIR)/*.pdf
	rm -rf $(BACKEND_DIR)/node_modules $(FRONTEND_DIR)/node_modules
	rm -f */.env

zip:
	zip -r $(ZIP_FILE) . \
	    -x ".git/*" \
	       "$(BACKEND_DIR)/node_modules/*" \
		   "$(FRONTEND_DIR)/node_modules/*" \
	       "*/.env"
	@echo "Projet zippé dans '$(ZIP_FILE)'"
