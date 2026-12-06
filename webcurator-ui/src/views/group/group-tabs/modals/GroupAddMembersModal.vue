<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import { inject, onMounted, type Ref, ref } from "vue";

import { formatGroupState } from "@/stores/group";
import { formatTargetState } from "@/stores/target";
import type { GroupMember } from "@/types/group";
import { useFetch, type UseFetchApis } from "@/utils/rest.api";

interface SearchItem {
  id: number;
  type: "group" | "target";
  name: string;
  state?: number;
  agency?: string;
}

interface TargetSearchResponse {
  targets: Array<{ id: number; name: string; state: number; agency: string }>;
}

interface GroupSearchResponse {
  groups: Array<{ id: number; name: string; state: number; agency: string }>;
}

const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const payload = dialogRef?.value?.data;
if (!payload) {
  dialogRef?.value.close();
}

const { groupId, existingMemberIds, onAdd } = payload as {
  groupId: number;
  existingMemberIds: number[];
  onAdd: CallableFunction;
};

const rest: UseFetchApis = useFetch();
const searchTerm = ref("");
const loading = ref(false);
const results = ref<SearchItem[]>([]);
const selected = ref<SearchItem[]>([]);

const formatStatus = (item: SearchItem) => {
  if (!item.state) {
    return "";
  }
  if (item.type === "group") {
    return formatGroupState(item.state);
  }
  return formatTargetState(item.state);
};

const fetchResults = async () => {
  loading.value = true;
  try {
    const [groupsResp, targetsResp] = await Promise.all([
      rest.post<GroupSearchResponse>(
        "groups",
        {
          filter: {
            name: searchTerm.value,
          },
          offset: 0,
          limit: 100,
        },
        { header: "X-HTTP-Method-Override", value: "GET" },
      ),
      rest.post<TargetSearchResponse>(
        "targets",
        {
          filter: {
            name: searchTerm.value,
          },
          offset: 0,
          limit: 100,
          sortBy: "name,asc",
        },
        { header: "X-HTTP-Method-Override", value: "GET" },
      ),
    ]);

    const groupItems: SearchItem[] = (groupsResp.groups || []).map((group) => ({
      id: group.id,
      type: "group",
      name: group.name,
      state: group.state,
      agency: group.agency,
    }));

    const targetItems: SearchItem[] = (targetsResp.targets || []).map(
      (target) => ({
        id: target.id,
        type: "target",
        name: target.name,
        state: target.state,
        agency: target.agency,
      }),
    );

    results.value = [...groupItems, ...targetItems].filter(
      (item) => item.id !== groupId && !existingMemberIds.includes(item.id),
    );
  } finally {
    loading.value = false;
  }
};

const addSelected = async () => {
  await onAdd(selected.value as GroupMember[]);
  dialogRef?.value.close();
};

onMounted(() => {
  fetchResults();
});
</script>

<template>
  <div class="flex gap-2 mb-3">
    <InputText
      v-model="searchTerm"
      class="w-full"
      placeholder="Search by name"
      @keyup.enter="fetchResults"
    />
    <Button
      class="wct-primary-button"
      label="Search"
      icon="pi pi-search"
      @click="fetchResults"
    />
  </div>

  <DataTable
    v-model:selection="selected"
    :value="results"
    dataKey="id"
    :loading="loading"
    size="small"
    paginator
    :rows="10"
  >
    <Column selectionMode="multiple" class="w-12" />
    <Column field="name" header="Name" />
    <Column field="type" header="Type" class="w-24" />
    <Column field="state" header="Status" class="w-24">
      <template #body="{ data }">
        {{ formatStatus(data) }}
      </template>
    </Column>
    <Column field="agency" header="Agency" class="w-30" />
  </DataTable>

  <div class="flex justify-end mt-4 gap-2">
    <Button label="Cancel" outlined @click="dialogRef?.close()" />
    <Button
      class="wct-primary-button"
      label="Add Selected"
      @click="addSelected"
      :disabled="selected.length === 0"
    />
  </div>
</template>
