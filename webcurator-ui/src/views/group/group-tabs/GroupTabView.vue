<script setup lang="ts">
import { useGroupGeneralDTO } from "@/stores/group";

import GroupTabPanelAccess from "./GroupTabPanelAccess.vue";
import GroupTabPanelAnnotations from "./GroupTabPanelAnnotations.vue";
import GroupTabPanelDescription from "./GroupTabPanelDescription.vue";
import GroupTabPanelGeneral from "./GroupTabPanelGeneral.vue";
import GroupTabPanelMemberOf from "./GroupTabPanelMemberOf.vue";
import GroupTabPanelMembers from "./GroupTabPanelMembers.vue";
import GroupTabPanelProfile from "./GroupTabPanelProfile.vue";
import GroupTabPanelSchedules from "./GroupTabPanelSchedules.vue";

defineProps<{
  editing: boolean;
  isGroupAvailable: boolean;
  validationErrors?: string | undefined;
}>();

defineEmits<{
  setEditing: [value: boolean];
  save: [];
}>();

const groupGeneral = useGroupGeneralDTO();
</script>

<template>
  <div class="2xl:w-5/6 flex flex-col">
    <div class="flex items-center justify-between w-full px-5 pt-8">
      <router-link to="/groups/">
        <span class="pi pi-arrow-left wct-back-button"></span>
      </router-link>
      <Button
        v-if="!editing"
        class="wct-primary-button"
        icon="pi pi-pencil"
        @click="$emit('setEditing', true)"
        label="Edit"
      />
      <div v-else class="flex gap-2">
        <Button
          class="wct-primary-button"
          icon="pi pi-times"
          @click="$emit('setEditing', false)"
          label="Cancel"
        />
        <Button
          class="wct-primary-button ml-2"
          icon="pi pi-save"
          @click="$emit('save')"
          label="Save"
        />
      </div>
    </div>

    <div
      class="flex items-center justify-start w-7/8"
      style="padding: var(--p-tabs-tabpanel-padding)"
    >
      <span class="title">{{ groupGeneral.name || "New Group" }}</span>
    </div>
  </div>

  <div class="2xl:w-5/6">
    <Tabs value="0" class="tabview-custom w-full">
      <TabList>
        <Tab value="0">General</Tab>
        <Tab value="1" :disabled="editing && groupGeneral.name === ''"
          >Description</Tab
        >
        <Tab value="2" :disabled="editing && groupGeneral.name === ''"
          >Profile</Tab
        >
        <Tab value="3" :disabled="editing && groupGeneral.name === ''"
          >Schedules</Tab
        >
        <Tab value="4" :disabled="editing && groupGeneral.name === ''"
          >Members</Tab
        >
        <Tab value="5" :disabled="editing && groupGeneral.name === ''"
          >Member of</Tab
        >
        <Tab value="6" :disabled="editing && groupGeneral.name === ''"
          >Annotations</Tab
        >
        <Tab value="7" :disabled="editing && groupGeneral.name === ''"
          >Access</Tab
        >
      </TabList>
      <TabPanels>
        <TabPanel value="0">
          <GroupTabPanelGeneral
            :editing="editing"
            :validationErrors="validationErrors ?? ''"
          />
        </TabPanel>
        <TabPanel value="1">
          <GroupTabPanelDescription :editing="editing" />
        </TabPanel>
        <TabPanel value="2">
          <GroupTabPanelProfile :editing="editing" />
        </TabPanel>
        <TabPanel value="3">
          <GroupTabPanelSchedules :editing="editing" />
        </TabPanel>
        <TabPanel value="4">
          <GroupTabPanelMembers :editing="editing" />
        </TabPanel>
        <TabPanel value="5">
          <GroupTabPanelMemberOf :editing="editing" />
        </TabPanel>
        <TabPanel value="6">
          <GroupTabPanelAnnotations :editing="editing" />
        </TabPanel>
        <TabPanel value="7">
          <GroupTabPanelAccess :editing="editing" />
        </TabPanel>
      </TabPanels>
    </Tabs>
  </div>
</template>
