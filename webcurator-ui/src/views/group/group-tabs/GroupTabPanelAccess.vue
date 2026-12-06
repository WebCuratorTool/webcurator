<script setup lang="ts">
import { ref } from "vue";

import WctFormField from "@/components/WctFormField.vue";
import WctTabViewPanel from "@/components/WctTabViewPanel.vue";
import { useGroupAccessDTO } from "@/stores/group";

const groupAccess = useGroupAccessDTO().access;

defineProps<{
  editing: boolean;
}>();

const accessZones = ref(["Public", "Onsite", "Restricted"]);
</script>

<template>
  <div class="flex items-center justify-between mt-6">
    <h4
      style="display: inline-block; height: auto; margin: 0; padding: 0 0 4px 0"
    >
      Access
    </h4>
  </div>

  <WctTabViewPanel class="mt-2">
    <div class="flex items-start justify-between gap-4">
      <div class="w-full">
        <WctFormField label="Display Group" inputId="display-group">
          <Checkbox
            v-if="editing"
            v-model="groupAccess.displayTarget"
            :binary="true"
            :disabled="!editing"
            inputId="display-group"
          />
          <p v-else class="font-semibold">
            {{ groupAccess.displayTarget ? "Yes" : "No" }}
          </p>
        </WctFormField>
        <WctFormField label="Access Zone">
          <Select
            v-if="editing"
            v-model="groupAccess.accessZoneText"
            :options="accessZones"
          />
          <p v-else class="font-semibold">{{ groupAccess.accessZoneText }}</p>
        </WctFormField>
        <WctFormField label="Introductory Display Note">
          <Textarea
            v-if="editing"
            v-model="groupAccess.displayNote"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupAccess.displayNote }}</p>
        </WctFormField>
      </div>
      <div class="w-full">
        <WctFormField label="Reason for Display Change">
          <Textarea
            v-if="editing"
            v-model="groupAccess.displayChangeReason"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">
            {{ groupAccess.displayChangeReason }}
          </p>
        </WctFormField>
      </div>
    </div>
  </WctTabViewPanel>
</template>
