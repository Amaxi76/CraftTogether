import { inject, provide } from "vue";

const BLUEPRINT_STAGE = Symbol("blueprintStage");

/**
 * Relie les popups "blueprint" à la feuille 3D sur laquelle ils se posent.
 * @param {object} stage
 * @param {import("vue").Ref<boolean>} stage.isActive la scène 3D est affichée
 * @param {import("vue").Ref<number>} stage.reveal opacité (0 à 1) du contenu du popup
 * @param {(width: number, height: number) => void} stage.setPanelSize
 */
export function provideBlueprintStage(stage) {
	provide(BLUEPRINT_STAGE, stage);
}

/** @returns la scène fournie par un parent, ou null : le popup s'affiche alors normalement */
export function useBlueprintStage() {
	return inject(BLUEPRINT_STAGE, null);
}
