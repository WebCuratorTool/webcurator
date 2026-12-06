<script setup lang="ts">
import { ref } from "vue";

import WctTabViewPanel from "@/components/WctTabViewPanel.vue";
import { useGroupAnnotationsDTO } from "@/stores/group";
import { useUserProfileStore } from "@/stores/users";
import { formatDate, formatTime } from "@/utils/helper";

defineProps<{
  editing: boolean;
}>();

const userProfile = useUserProfileStore();
const groupAnnotations = useGroupAnnotationsDTO();

const newNote = ref("");

const addAnnotation = () => {
  if (!newNote.value.trim()) {
    return;
  }

  groupAnnotations.annotations.unshift({
    date: new Date().toISOString(),
    user: userProfile.name,
    note: newNote.value.trim(),
    alert: false,
  });

  newNote.value = "";
};

const removeAnnotation = (index: number) => {
  groupAnnotations.annotations.splice(index, 1);
};
</script>

<template>
  <div class="flex items-center justify-between mt-6">
    <h4
      style="display: inline-block; height: auto; margin: 0; padding: 0 0 4px 0"
    >
      Annotations
    </h4>
  </div>

  <WctTabViewPanel class="mt-2">
    <div v-if="editing" class="mb-4">
      <Textarea
        v-model="newNote"
        rows="3"
        class="mb-2"
        placeholder="Add annotation"
      />
      <div class="flex justify-end">
        <Button
          class="wct-primary-button"
          icon="pi pi-plus"
          label="Add"
          @click="addAnnotation"
        />
      </div>
    </div>

    <DataTable
      v-if="groupAnnotations.annotations.length > 0"
      :value="groupAnnotations.annotations"
      size="small"
      :rowHover="true"
    >
      <Column header="Date" class="w-30">
        <template #body="{ data }">
          {{ formatDate(data.date) }} {{ formatTime(data.date) }}
        </template>
      </Column>
      <Column field="user" header="User" class="w-30" />
      <Column field="note" header="Notes" />
      <Column v-if="editing" header="Action" class="w-20">
        <template #body="{ index }">
          <Button icon="pi pi-trash" text @click="removeAnnotation(index)" />
        </template>
      </Column>
    </DataTable>

    <div v-else class="text-center">
      <p class="text-500">There are no annotations available.</p>
    </div>
  </WctTabViewPanel>
</template>
