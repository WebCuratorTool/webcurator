<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import { inject, onMounted, type Ref, ref } from "vue";

import { formatGroupState } from "@/stores/group";
import { useFetch, type UseFetchApis } from "@/utils/rest.api";

interface GroupResult {
  id: number;
  name: string;
  type: string;
  state: number;
  agency: string;
}

interface GroupSearchResponse {
  groups: GroupResult[];
}

const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const payload = dialogRef?.value?.data;
if (!payload) {
  dialogRef?.value.close();
}

const { groupId, onMove } = payload as {
  groupId: number;
  onMove: CallableFunction;
};

const rest: UseFetchApis = useFetch();
const searchTerm = ref("");
const loading = ref(false);
const groups = ref<GroupResult[]>([]);
const selectedGroup = ref<GroupResult>();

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
  } finally {
    loading.value = false;
  }
};

const applyMove = async () => {
  if (!selectedGroup.value) {
    return;
  }
  await onMove(selectedGroup.value.id);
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
      placeholder="Search destination group"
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
    v-model:selection="selectedGroup"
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
      label="Move"
      @click="applyMove"
      :disabled="!selectedGroup"
    />
  </div>
</template>
