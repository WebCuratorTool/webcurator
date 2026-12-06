<script setup lang="ts">
import { useDialog } from "primevue/usedialog";
import { computed, defineAsyncComponent, onMounted, ref } from "vue";
import { useRoute } from "vue-router";

import WctTabViewPanel from "@/components/WctTabViewPanel.vue";
import { useGroupGeneralDTO, useGroupMemberOfDTO } from "@/stores/group";
import { useUsersStore } from "@/stores/users";
import { useAlertStore } from "@/utils/alertStore";
import { formatDate } from "@/utils/helper";
import { useFetch, type UseFetchApis } from "@/utils/rest.api";

const AddParentModal = defineAsyncComponent(
  () => import("./modals/GroupAddParentModal.vue"),
);

const props = defineProps<{
  editing: boolean;
  validationErrors: string;
}>();

const route = useRoute();
const rest: UseFetchApis = useFetch();
const users = useUsersStore();
const alertStore = useAlertStore();
const addParentModal = useDialog();

const groupGeneral = useGroupGeneralDTO();
const groupMemberOf = useGroupMemberOfDTO();
const groupId = computed(() => Number(route.params.id));
const groupTypes = ref<string[]>([]);

onMounted(() => {
  rest.get<string[]>("groups/types").then((types) => {
    groupTypes.value = types;
  });
});

const showParentPicker = () => {
  if (!groupId.value || !props.editing) {
    return;
  }

  addParentModal.open(AddParentModal, {
    props: {
      header: "Select Parent Group",
      modal: true,
      dismissableMask: true,
      style: { width: "60rem" },
    },
    data: {
      groupId: groupId.value,
      existingParentId:
        groupMemberOf.memberOf.length > 0
          ? groupMemberOf.memberOf[0].id
          : undefined,
      onSelect: async (parentId: number) => {
        try {
          const existingParentId =
            groupMemberOf.memberOf.length > 0
              ? groupMemberOf.memberOf[0].id
              : undefined;

          if (existingParentId && existingParentId !== parentId) {
            await rest.delete(
              `groups/${existingParentId}/members/${groupId.value}`,
            );
          }

          await rest.post(`groups/${parentId}/members/${groupId.value}`, {});

          const memberOf = await rest.get(
            "groups/" + groupId.value + "/memberOf",
          );
          groupMemberOf.setData(
            memberOf as { id: number; type: string; name: string }[],
          );
          alertStore.info("Parent group updated");
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : "Failed to set parent group";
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
      General
    </h4>
  </div>
  <WctTabViewPanel class="mt-2">
    <Message v-if="validationErrors" severity="warn" class="mb-4">{{
      validationErrors
    }}</Message>

    <WctFormField label="Id">
      <p class="font-semibold">{{ groupGeneral.id || "(new)" }}</p>
    </WctFormField>

    <WctFormField
      v-if="groupId && groupGeneral.type === 'sub-group'"
      label="Parent Group"
    >
      <div class="flex items-center gap-2 w-full">
        <InputText
          :modelValue="
            groupMemberOf.memberOf.length > 0
              ? groupMemberOf.memberOf[0].name
              : ''
          "
          readonly
        />
        <Button
          v-if="editing"
          icon="pi pi-plus"
          label="Add"
          text
          @click="showParentPicker"
        />
      </div>
    </WctFormField>

    <WctFormField label="Name">
      <InputText v-if="editing" v-model="groupGeneral.name" />
      <p v-else class="font-semibold">{{ groupGeneral.name }}</p>
    </WctFormField>

    <WctFormField label="Description">
      <Textarea v-if="editing" v-model="groupGeneral.description" rows="4" />
      <p v-else class="font-semibold">{{ groupGeneral.description }}</p>
    </WctFormField>

    <WctFormField label="Reference Number">
      <InputText v-if="editing" v-model="groupGeneral.referenceNumber" />
      <p v-else class="font-semibold">{{ groupGeneral.referenceNumber }}</p>
    </WctFormField>

    <WctFormField label="Type">
      <Select
        v-if="editing"
        v-model="groupGeneral.type"
        :options="groupTypes"
        showClear
      />
      <p v-else class="font-semibold">{{ groupGeneral.type }}</p>
    </WctFormField>

    <WctFormField label="Owner">
      <Select
        v-if="editing"
        v-model="groupGeneral.owner"
        :options="users.userListWithEmptyItem"
        optionValue="code"
        optionLabel="name"
      />
      <p v-else class="font-semibold">{{ groupGeneral.owner }}</p>
    </WctFormField>

    <WctFormField label="Ownership Info">
      <Textarea v-if="editing" v-model="groupGeneral.ownerInfo" rows="2" />
      <p v-else class="font-semibold">{{ groupGeneral.ownerInfo }}</p>
    </WctFormField>

    <WctFormField label="From Date">
      <DatePicker
        v-if="editing"
        v-model="groupGeneral.dateFrom"
        showIcon
        dateFormat="dd/mm/yy"
      />
      <p v-else class="font-semibold">
        {{
          groupGeneral.dateFrom
            ? formatDate(groupGeneral.dateFrom.toString())
            : ""
        }}
      </p>
    </WctFormField>

    <WctFormField label="To Date">
      <DatePicker
        v-if="editing"
        v-model="groupGeneral.dateTo"
        showIcon
        dateFormat="dd/mm/yy"
      />
      <p v-else class="font-semibold">
        {{
          groupGeneral.dateTo ? formatDate(groupGeneral.dateTo.toString()) : ""
        }}
      </p>
    </WctFormField>

    <WctFormField label="Harvest Type">
      <div v-if="editing" class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <RadioButton
            v-model="groupGeneral.sipType"
            :value="2"
            inputId="sip-many"
          />
          <label for="sip-many">Generate one Harvest Result per member</label>
        </div>
        <div class="flex items-center gap-2">
          <RadioButton
            v-model="groupGeneral.sipType"
            :value="1"
            inputId="sip-one"
          />
          <label for="sip-one"
            >Generate a single Harvest Result for this group</label
          >
        </div>
      </div>
      <p v-else class="font-semibold">
        {{
          groupGeneral.sipType === 2
            ? "Generate one Harvest Result per member"
            : "Generate a single Harvest Result for this group"
        }}
      </p>
    </WctFormField>
  </WctTabViewPanel>
</template>
