<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import { inject, onMounted, type Ref, ref } from "vue";

import { formatGroupState } from "@/stores/group";
import { useFetch, type UseFetchApis } from "@/utils/rest.api";

interface ParentResult {
  id: number;
  name: string;
  type: string;
  state: number;
  agency: string;
}

interface GroupSearchResponse {
  groups: ParentResult[];
}

const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const payload = dialogRef?.value?.data;
if (!payload) {
  dialogRef?.value.close();
}

const { groupId, existingParentId, onSelect } = payload as {
  groupId: number;
  existingParentId?: number;
  onSelect: CallableFunction;
};

const rest: UseFetchApis = useFetch();
const searchTerm = ref("");
const loading = ref(false);
const groups = ref<ParentResult[]>([]);
const selectedParent = ref<ParentResult>();

const fetchGroups = async () => {
  loading.value = true;
  try {
    const response = await rest.post<GroupSearchResponse>(
      "groups",
      {
        filter: {
          name: searchTerm.value,
        },
        offset: 0,
        limit: 100,
      },
      { header: "X-HTTP-Method-Override", value: "GET" },
    );

    groups.value = (response.groups || []).filter(
      (group) => group.id !== groupId,
    );

    if (existingParentId) {
      selectedParent.value = groups.value.find(
        (group) => group.id === existingParentId,
      );
    }
  } finally {
    loading.value = false;
  }
};

const selectParent = async () => {
  if (!selectedParent.value) {
    return;
  }
  await onSelect(selectedParent.value.id);
  dialogRef?.value.close();
};

onMounted(() => {
  fetchGroups();
});
</script>

<template>
  <div class="flex gap-2 mb-3">
    <InputText
      v-model="searchTerm"
      class="w-full"
      placeholder="Search by name"
      @keyup.enter="fetchGroups"
    />
    <Button
      class="wct-primary-button"
      label="Search"
      icon="pi pi-search"
      @click="fetchGroups"
    />
  </div>

  <DataTable
    v-model:selection="selectedParent"
    :value="groups"
    dataKey="id"
    selectionMode="single"
    :loading="loading"
    size="small"
    paginator
    :rows="10"
  >
    <Column selectionMode="single" class="w-12" />
    <Column field="name" header="Name" />
    <Column field="type" header="Type" class="w-24" />
    <Column field="state" header="Status" class="w-24">
      <template #body="{ data }">
        {{ formatGroupState(data.state) }}
      </template>
    </Column>
    <Column field="agency" header="Agency" class="w-30" />
  </DataTable>

  <div class="flex justify-end mt-4 gap-2">
    <Button label="Cancel" outlined @click="dialogRef?.close()" />
    <Button
      class="wct-primary-button"
      label="Save"
      @click="selectParent"
      :disabled="!selectedParent"
    />
  </div>
</template>
