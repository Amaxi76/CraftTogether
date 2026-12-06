<script setup>
import { computed, ref } from 'vue';
import ResourceInList from './ResourceInList.vue';


    const props = defineProps({
        resources:{type: Object, required: true}
    })
    const emit = defineEmits(['spawn', 'open-info'])
    const resourceSearch = ref('')


    const resourceVisibleSearch = computed(()=>{
        const temp = []
        if (props.resources){
            for ( const [ id, resource] of Object.entries(props.resources)) {
                if (resource.name.toLowerCase().includes(resourceSearch.value.toLowerCase())){
                temp.push(id)
                }
            }
        }
        return temp
    })
</script>


<template>
<div class="h-screen absolute right-0 w-100 top-0 bottom-0 drop-shadow-[0_0_10px_rgba(0_0_0/1.0)] bg-side-effect bg-cover bg-no-repeat">
    <div class="flex flex-col ml-20 overflow-y-scroll h-full pb-20">
    <ResourceInList
    v-for="id in resourceVisibleSearch"
      :key="id" 
      :emoji="props.resources[id].emoji" 
      :name="props.resources[id].name"
      :type="props.resources[id].type"
      :resource-id="id"
      @spawn="(resourceId, event) => emit('spawn', resourceId, event)"
      @open-info="(resourceId) => emit('open-info', resourceId)"
      >
    </ResourceInList>
    </div>
    <input v-model="resourceSearch" type="text" placeholder="Recherche" 
      class="prompt absolute bottom-0 backdrop-blur-2xl p-3 border border-white text-white border-dashed ml-20 mr-10 mb-2 focus:outline-none"
      />
  </div>

</template>