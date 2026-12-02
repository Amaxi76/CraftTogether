<script setup>
const props = defineProps(['emoji', 'name', 'spawnResource', 'ressourceId'])

</script>

<template>
<button
        type="button"
        class="text-left text-white p-5 text-2xl cursor-pointer"
        @mousedown.prevent="spawnResource(ressourceId, $event)"
      >
        <span>{{ emoji }}</span>
        <span>{{ name }}</span>
      </button>
  </template>