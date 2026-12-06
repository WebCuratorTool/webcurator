<script setup lang="ts">
import WctTabViewPanel from "@/components/WctTabViewPanel.vue";
import { useGroupMemberOfDTO } from "@/stores/group";

defineProps<{
  editing: boolean;
}>();

const groupMemberOf = useGroupMemberOfDTO();
</script>

<template>
  <div class="flex items-center justify-between mt-6">
    <h4
      style="display: inline-block; height: auto; margin: 0; padding: 0 0 4px 0"
    >
      Member of
    </h4>
  </div>

  <WctTabViewPanel class="mt-2">
    <DataTable
      v-if="groupMemberOf.memberOf.length > 0"
      :value="groupMemberOf.memberOf"
      dataKey="id"
      size="small"
      :rowHover="true"
    >
      <Column field="type" header="Type" class="w-30">
        <template #body="{ data }">
          {{ data.type === "group" ? "Group" : "Target" }}
        </template>
      </Column>
      <Column field="name" header="Name" />
      <Column header="Action" class="w-30">
        <template #body="{ data }">
          <Button
            icon="pi pi-eye"
            text
            @click="$router.push(`/groups/${data.id}`)"
          />
          <Button
            v-if="editing"
            icon="pi pi-pencil"
            text
            @click="$router.push(`/groups/${data.id}`)"
          />
        </template>
      </Column>
    </DataTable>

    <div v-else class="text-center">
      <p class="text-500">This group is not a member of any other groups.</p>
    </div>
  </WctTabViewPanel>
</template>
