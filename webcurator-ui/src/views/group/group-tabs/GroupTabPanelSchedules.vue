<script setup lang="ts">
import { useDialog } from "primevue/usedialog";
import { defineAsyncComponent } from "vue";

import WctTabViewPanel from "@/components/WctTabViewPanel.vue";
import { useGroupSchedulesDTO } from "@/stores/group";
import type { GroupSchedule } from "@/types/group";
import { formatDatetime } from "@/utils/helper";

const ScheduleModal = defineAsyncComponent(
  () => import("./modals/GroupScheduleModal.vue"),
);
const scheduleModal = useDialog();

const groupSchedulesStore = useGroupSchedulesDTO();

const newSchedule: GroupSchedule = {
  cron: "",
  startDate: Date.now(),
  endDate: null,
  type: -3,
  nextExecutionDate: null,
  lastProcessedDate: null,
  owner: "",
};

defineProps<{
  editing: boolean;
}>();

const showScheduleModal = (
  groupSchedule: GroupSchedule,
  editingSchedule: boolean,
  isNewSchedule: boolean,
) => {
  scheduleModal.open(ScheduleModal, {
    props: {
      header: "Schedule",
      modal: true,
      dismissableMask: true,
    },
    data: {
      groupSchedule,
      editingSchedule,
      isNewSchedule,
    },
  });
};
</script>

<template>
  <div class="flex items-center justify-between mt-6">
    <h4
      style="display: inline-block; height: auto; margin: 0; padding: 0 0 4px 0"
    >
      Schedule
    </h4>
    <Button
      v-if="editing"
      icon="pi pi-plus"
      label="Add"
      text
      @click="showScheduleModal(newSchedule, true, true)"
    />
  </div>

  <WctTabViewPanel class="mt-2">
    <DataTable
      v-if="
        groupSchedulesStore.schedules && groupSchedulesStore.schedules.length
      "
      class="w-full"
      :rowHover="true"
      :value="groupSchedulesStore.schedules"
    >
      <Column field="cron" header="Schedule" />
      <Column field="owner" header="Owner" />
      <Column
        field="nextExecutionDate"
        header="Next Scheduled Time"
        dataType="date"
      >
        <template #body="{ data }">
          {{
            data.nextExecutionDate ? formatDatetime(data.nextExecutionDate) : ""
          }}
        </template>
      </Column>
      <Column header="Action">
        <template #body="{ data }">
          <Button
            class="p-button-text"
            style="width: 2rem"
            icon="pi pi-eye"
            v-tooltip.bottom="'View Schedule'"
            text
            @click="showScheduleModal(data, false, false)"
          />
          <Button
            v-if="editing"
            class="p-button-text"
            style="width: 2rem"
            icon="pi pi-pencil"
            v-tooltip.bottom="'Edit Schedule'"
            text
            @click="showScheduleModal(data, true, false)"
          />
          <Button
            v-if="editing"
            class="p-button-text"
            style="width: 2rem"
            icon="pi pi-trash"
            v-tooltip.bottom="'Remove Schedule'"
            text
            @click="groupSchedulesStore.removeSchedule(data.id)"
          />
        </template>
      </Column>
    </DataTable>
    <div v-else class="text-center">
      <p class="text-500">No schedules have been created for this group</p>
    </div>
  </WctTabViewPanel>
</template>
