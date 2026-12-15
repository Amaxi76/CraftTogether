<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from "vue";
import ResourceInList from "./ResourceInList.vue";
import RulerScroll from "./RulerScroll.vue";
import PlayerProfile from "./PlayerProfile.vue";
import Button from "./ui/Button.vue";
import { Filter, ArrowUp } from "reicon-vue";
import { useAuth } from "@/composables/auth.js";

const props = defineProps({
	resources: { type: Object, required: true },
});
const emit = defineEmits(["spawn", "open-info"]);

const { isAuthenticated } = useAuth();

const resourceSearch = ref("");
const sortType = ref("discover"); // 'name' | 'discover'
const reversed = ref(false);
const openedSort = ref(false);
const sortRoot = ref(null);

const sortOptions = [
	{ value: "name", label: "Alphabétique", icon: "A→Z" },
	{ value: "discover", label: "Découverte", icon: "🕐" },
];

const filterOptions = [
	{ value: "basics", label: "Basiques", color: "border-white text-white bg-white/20" },
	{
		value: "discoveries",
		label: "Découvertes",
		color: "border-orange-300 text-orange-300 bg-orange-300/20",
	},
	{
		value: "customs",
		label: "Personalisés",
		color: "border-pink-300 text-pink-300 bg-pink-300/20",
	},
];

const filters = ref({ basics: true, discoveries: true, customs: true });

const resourceVisibleSearch = computed(() => {
	const query = resourceSearch.value.trim().toLowerCase();
	let ids = Object.keys(props.resources).filter((id) =>
		props.resources[id].name.toLowerCase().includes(query),
	);

	ids = ids.filter(
		(e) =>
			(props.resources[e].type === "basic" && filters.value.basics) ||
			(props.resources[e].type === "discovery" && filters.value.discoveries) ||
			(props.resources[e].type === "custom" && filters.value.customs),
	);

	if (sortType.value === "name") {
		ids.sort((a, b) => props.resources[a].name.localeCompare(props.resources[b].name));
	} else {
		// Sans date (éléments de base) = les plus anciens
		ids.sort((a, b) =>
			(props.resources[a].discoveredAt ?? "").localeCompare(
				props.resources[b].discoveredAt ?? "",
			),
		);
	}

	if (reversed.value) ids.reverse();
	return ids;
});

function onPointerDownOutside(event) {
	if (openedSort.value && !sortRoot.value?.contains(event.target)) openedSort.value = false;
}

onMounted(() => window.addEventListener("pointerdown", onPointerDownOutside, true));
onBeforeUnmount(() => window.removeEventListener("pointerdown", onPointerDownOutside, true));
</script>

<template>
	<div
		class="h-screen absolute right-0 flex flex-col w-100 top-0 bottom-0 drop-shadow-[0_0_10px_rgba(0_0_0/1.0)] bg-side-effect bg-cover bg-no-repeat"
	>
		<PlayerProfile
			v-if="isAuthenticated"
			class="mr-5 ml-20 shrink-0 border-b border-dashed border-white/60 py-4"
			:resource-count="Object.keys(props.resources).length"
		/>

		<div class="relative min-h-0 flex-1">
			<RulerScroll class="flex flex-col ml-20 h-full pb-20">
				<ResourceInList
					v-for="id in resourceVisibleSearch"
					:key="id"
					:emoji="props.resources[id].emoji"
					:name="props.resources[id].name"
					:type="props.resources[id].type"
					:resource-id="id"
					@spawn="(resourceId, event) => emit('spawn', resourceId, event)"
					@open-info="(resourceId) => emit('open-info', resourceId)"
				/>
			</RulerScroll>
		</div>

		<div class="absolute bottom-0 flex ml-25 mb-2 items-center gap-2">
			<input
				v-model="resourceSearch"
				type="text"
				placeholder="Recherche"
				class="prompt backdrop-blur-2xl p-3 border border-white text-white border-dashed focus:outline-none w-55"
			/>

			<div ref="sortRoot" class="relative">
				<Button
					:variant="openedSort ? 'primary' : 'secondary'"
					:icon="Filter"
					aria-label="Trier"
					:aria-expanded="openedSort"
					@click="openedSort = !openedSort"
				/>

				<Transition name="sort">
					<div
						v-if="openedSort"
						class="prompt absolute bottom-full right-0 mb-3 w-64 origin-bottom-right border border-dashed border-white/70 bg-[rgb(2_89_158)] p-3 text-white shadow-2xl backdrop-blur-md"
					>
						<p class="mb-2 text-xs uppercase tracking-widest text-white/60">
							Trier par
						</p>
						<div class="flex flex-col gap-1">
							<button
								v-for="option in filterOptions"
								:key="option.value"
								type="button"
								class="flex cursor-pointer items-center gap-3 border px-3 py-2 text-left transition-colors duration-150"
								:class="
									filters[option.value]
										? option.color
										: 'border-transparent hover:bg-white/10'
								"
								@click="filters[option.value] = !filters[option.value]"
							>
								<span>{{ option.label }}</span>
							</button>
						</div>
						<p class="mb-2 text-xs uppercase tracking-widest text-white/60">
							Trier par
						</p>

						<div class="flex flex-col gap-1">
							<button
								v-for="option in sortOptions"
								:key="option.value"
								type="button"
								class="flex cursor-pointer items-center gap-3 border px-3 py-2 text-left transition-colors duration-150"
								:class="
									sortType === option.value
										? 'border-amber-300 bg-amber-300/15 text-amber-300'
										: 'border-transparent hover:bg-white/10'
								"
								@click="sortType = option.value"
							>
								<span class="w-10 text-center text-sm">{{ option.icon }}</span>
								<span>{{ option.label }}</span>
							</button>
						</div>

						<div class="my-3 h-px bg-white/30" />

						<Button
							variant="secondary"
							:icon="ArrowUp"
							icon-position="right"
							:label="reversed ? 'Décroissant' : 'Croissant'"
							:class="{ reversed }"
							@click="reversed = !reversed"
						/>
					</div>
				</Transition>
			</div>
		</div>
	</div>
</template>

<style scoped>
.reversed :deep(svg) {
	transform: rotate(180deg);
}

.sort-enter-active {
	transition:
		transform 0.35s cubic-bezier(0.34, 1, 0.64, 1),
		opacity 0.2s ease-out;
}
.sort-leave-active {
	transition:
		transform 0.15s ease-in,
		opacity 0.15s ease-in;
}
.sort-enter-from,
.sort-leave-to {
	transform: scale(0.95);
	opacity: 0;
}
</style>
