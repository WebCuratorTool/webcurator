<script setup lang="ts">
import { useDialog } from "primevue/usedialog";
import { computed, defineAsyncComponent, ref } from "vue";
import { useRoute } from "vue-router";

import WctTabViewPanel from "@/components/WctTabViewPanel.vue";
import { useGroupMemberOfDTO, useGroupMembersDTO } from "@/stores/group";
import type { GroupMember } from "@/types/group";
import { useAlertStore } from "@/utils/alertStore";
import { useFetch, type UseFetchApis } from "@/utils/rest.api";

const AddMembersModal = defineAsyncComponent(
  () => import("./modals/GroupAddMembersModal.vue"),
);
const MoveTargetsModal = defineAsyncComponent(
  () => import("./modals/GroupMoveTargetsModal.vue"),
);

const props = defineProps<{
  editing: boolean;
}>();

const route = useRoute();
const rest: UseFetchApis = useFetch();
const alertStore = useAlertStore();
const dialog = useDialog();

const groupMembers = useGroupMembersDTO();
const groupMemberOf = useGroupMemberOfDTO();
const selectedMembers = ref<GroupMember[]>([]);

const groupId = computed(() => Number(route.params.id));

const refreshRelations = async () => {
  if (!groupId.value) {
    return;
  }
  const members = await rest.get("groups/" + groupId.value + "/members");
  const memberOf = await rest.get("groups/" + groupId.value + "/memberOf");
  groupMembers.setData(members as GroupMember[]);
  groupMemberOf.setData(memberOf as GroupMember[]);
};

const removeMember = async (memberId: number) => {
  if (!groupId.value) {
    return;
  }

  try {
    await rest.delete(`groups/${groupId.value}/members/${memberId}`);
    await refreshRelations();
    alertStore.info("Member removed");
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to remove member";
    alertStore.error(message);
  }
};

const showAddMembers = () => {
  if (!groupId.value || !props.editing) {
    return;
  }

  dialog.open(AddMembersModal, {
    props: {
      header: "Add Members",
      modal: true,
      dismissableMask: true,
      style: { width: "70rem" },
    },
    data: {
      groupId: groupId.value,
      existingMemberIds: groupMembers.members.map((member) => member.id),
      onAdd: async (members: GroupMember[]) => {
        try {
          for (const member of members) {
            if (member.type === "group" && member.id === groupId.value) {
              continue;
            }
            await rest.post(`groups/${groupId.value}/members/${member.id}`, {});
          }
          await refreshRelations();
          alertStore.info("Members added");
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : "Failed to add members";
          alertStore.error(message);
        }
      },
    },
  });
};

const moveSelectedTargets = () => {
  if (!groupId.value || !props.editing) {
    return;
  }

  const targetMembers = selectedMembers.value.filter(
    (member) => member.type === "target",
  );
  if (targetMembers.length === 0) {
    alertStore.warning("Select one or more target members to move");
    return;
  }

  dialog.open(MoveTargetsModal, {
    props: {
      header: "Move Targets",
      modal: true,
      dismissableMask: true,
      style: { width: "60rem" },
    },
    data: {
      groupId: groupId.value,
      onMove: async (destinationGroupId: number) => {
        try {
          for (const member of targetMembers) {
            await rest.delete(`groups/${groupId.value}/members/${member.id}`);
            await rest.post(
              `groups/${destinationGroupId}/members/${member.id}`,
              {},
            );
          }
          selectedMembers.value = [];
          await refreshRelations();
          alertStore.info("Targets moved");
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : "Failed to move targets";
          alertStore.error(message);
        }
      },
    },
  });
};
</script>

<template>
  <div class="flex items-center justify-between mt-6">
    <h4
      style="display: inline-block; height: auto; margin: 0; padding: 0 0 4px 0"
    >
      Members
    </h4>
    <div v-if="editing" class="flex gap-2">
      <Button
        icon="pi pi-plus"
        label="Add Members"
        text
        @click="showAddMembers"
      />
      <Button
        icon="pi pi-share-alt"
        label="Move Targets"
        text
        @click="moveSelectedTargets"
      />
    </div>
  </div>

  <WctTabViewPanel class="mt-2">
    <DataTable
      v-if="groupMembers.members.length > 0"
      :value="groupMembers.members"
      dataKey="id"
      size="small"
      v-model:selection="selectedMembers"
      :rowHover="true"
    >
      <Column v-if="editing" selectionMode="multiple" class="w-12" />
      <Column field="type" header="Type" class="w-30">
        <template #body="{ data }">
          {{ data.type === "group" ? "Group" : "Target" }}
        </template>
      </Column>
      <Column field="name" header="Name" />
      <Column header="Action" class="w-30">
        <template #body="{ data }">
          <Button
            v-if="data.type === 'group'"
            icon="pi pi-eye"
            text
            @click="$router.push(`/groups/${data.id}`)"
          />
          <Button
            v-if="editing"
            icon="pi pi-trash"
            text
            @click="removeMember(data.id)"
          />
        </template>
      </Column>
    </DataTable>

    <div v-else class="text-center">
      <p class="text-500">This group has no members.</p>
    </div>
  </WctTabViewPanel>
</template>
